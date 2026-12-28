import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContentReport, ReportDecision, ReportDetails } from '../../reports/content-report.model';
import { ContentReportService } from '../../reports/content-report.service';
import { UserService } from '../../user.service';

@Component({
    selector: 'app-report-review-dialog',
    imports: [DatePipe, TitleCasePipe, FormsModule, RouterLink],
    templateUrl: './report-review-dialog.html',
    styleUrl: './report-review-dialog.css',
})
export class ReportReviewDialog {
    private readonly service = inject(ContentReportService);
    private readonly users = inject(UserService);
    private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

    readonly decided = output<ContentReport>();
    readonly outdated = output<string>();

    readonly details = signal<ReportDetails | null>(null);
    readonly saving = signal(false);
    readonly decisionError = signal('');
    action: ReportDecision['status'] | null = null;
    reason = '';
    removeContent = false;

    open(details: ReportDetails): void {
        this.details.set(details);
        this.choose(null);
        this.dialog().nativeElement.showModal();
    }

    choose(action: ReportDecision['status'] | null): void {
        this.action = action;
        this.reason = '';
        this.removeContent = false;
        this.decisionError.set('');
    }

    submit(): void {
        const details = this.details();
        if (!details || details.report.status !== 'NEW' || !this.action || this.saving()) return;
        if (this.action === 'REJECTED' && !this.reason.trim()) return;
        const decision: ReportDecision = this.action === 'REJECTED'
            ? { status: 'REJECTED', rejectionReason: this.reason.trim() }
            : { status: 'ACCEPTED', removeContent: !!details.recipe && this.removeContent };
        this.saving.set(true);
        this.decisionError.set('');
        this.service.decide(details.report.id, decision).subscribe({
            next: updated => {
                this.saving.set(false);
                this.dialog().nativeElement.close();
                this.decided.emit(updated);
            },
            error: err => {
                this.saving.set(false);
                const message = this.users.getErrorMessage(err, 'Could not save this decision.');
                if (err.status === 409 || err.status === 404) {
                    this.dialog().nativeElement.close();
                    this.outdated.emit(message);
                } else {
                    this.decisionError.set(message);
                }
            },
        });
    }
}