export type ReportableContentType = 'RECIPE' | 'COMMENT' | 'PHOTO';

export type ContentReportStatus = 'NEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface ContentReport {
    readonly id: string;
    readonly contentType: ReportableContentType;
    readonly contentId: string;
    readonly contentLabel: string;
    readonly reason: string;
    readonly submittedBy: string;
    readonly submittedAt: string;
    readonly status: ContentReportStatus;
}

export interface ContentReportTarget {
    readonly contentType: ReportableContentType;
    readonly contentId: string;
    readonly contentLabel: string;
}
