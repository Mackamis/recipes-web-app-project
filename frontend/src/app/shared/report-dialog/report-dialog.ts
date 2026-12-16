import { Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContentReportTarget } from '../../reports/content-report.model';

const MAX_REASON_LENGTH = 1000;

@Component({
    selector: 'app-report-dialog',
    imports: [ReactiveFormsModule],
    templateUrl: './report-dialog.html',
    styleUrl: './report-dialog.css',
})
export class ReportDialog {
    readonly target = input.required<ContentReportTarget>();
    readonly error = input('');
    readonly closed = output<void>();
    readonly submitted = output<string>();
    readonly form = new FormGroup({
        reason: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.maxLength(MAX_REASON_LENGTH)],
        }),
    });

    get reason(): FormControl<string> {
        return this.form.controls.reason;
    }

    submit(): void {
        this.reason.markAsTouched();
        const value = this.reason.value.trim();
        if (!value || value.length > MAX_REASON_LENGTH) return;
        this.submitted.emit(value);
    }

    closeOnBackdrop(event: MouseEvent): void {
        if (event.target === event.currentTarget) this.closed.emit();
    }
}
