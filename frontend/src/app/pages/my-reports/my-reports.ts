import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentReportService } from '../../reports/content-report.service';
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
    readonly reports = this.reportService.reports;
    errorMessage = '';
    successMessage = '';

    constructor() {
        try {
            this.reportService.loadMine();
        } catch {
            this.errorMessage = 'Your reports could not be loaded. Please try again.';
        }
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
        this.errorMessage = '';
        this.successMessage = '';
        try {
            this.reportService.withdraw(report.id);
            this.successMessage = 'Your report has been withdrawn.';
        } catch {
            this.errorMessage = 'This report could not be withdrawn. Only new reports can be withdrawn.';
        }
    }
}
