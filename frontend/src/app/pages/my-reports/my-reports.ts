import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentReportService } from '../../reports/content-report.service';
import { UserService } from '../../user.service';
import {
    ContentReport,
    ContentReportStatus,
    ReportableContentType,
} from '../../reports/content-report.model';

@Component({
    selector: 'app-my-reports',
    imports: [DatePipe, RouterLink],
    templateUrl: './my-reports.html',
    styleUrl: './my-reports.css',
})
export class MyReports {
    private readonly reportService = inject(ContentReportService);
    private readonly userService = inject(UserService);
    readonly reports = this.reportService.reports;
    readonly errorMessage = signal('');
    readonly successMessage = signal('');
    readonly loading = signal(true);
    readonly loadFailed = signal(false);
    readonly withdrawingId = signal<string | null>(null);

    constructor() {
        this.reportService.loadMine().subscribe({
            next: () => this.loading.set(false),
            error: error => {
                this.loading.set(false);
                this.loadFailed.set(true);
                this.errorMessage.set(this.userService.getErrorMessage(
                    error,
                    'Your reports could not be loaded. Please try again.',
                ));
            },
        });
    }

    contentTypeLabel(type: ReportableContentType): string {
        const labels: Record<ReportableContentType, string> = {
            RECIPE: 'Recipe',
            COMMENT: 'Comment',
            PHOTO: 'Photo',
        };
        return labels[type];
    }

    statusLabel(status: ContentReportStatus): string {
        const labels: Record<ContentReportStatus, string> = {
            NEW: 'New',
            ACCEPTED: 'Accepted',
            REJECTED: 'Rejected',
            WITHDRAWN: 'Withdrawn',
        };
        return labels[status];
    }

    withdraw(report: ContentReport): void {
        this.errorMessage.set('');
        this.successMessage.set('');
        this.withdrawingId.set(report.id);
        this.reportService.withdraw(report.id).subscribe({
            next: () => {
                this.withdrawingId.set(null);
                this.successMessage.set('Your report has been withdrawn.');
            },
            error: error => {
                this.withdrawingId.set(null);
                this.errorMessage.set(this.userService.getErrorMessage(
                    error,
                    'This report could not be withdrawn.',
                ));
            },
        });
    }
}
