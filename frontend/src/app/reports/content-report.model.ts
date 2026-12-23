import type { ApiRecipe } from '../recipes/recipe-details.model';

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
    readonly rejectionReason: string | null;
    readonly contentRemoved: boolean;
}

export interface ReportDetails {
    readonly report: ContentReport;
    readonly recipe: ApiRecipe | null;
}

export type ReportDecision =
    { status: 'ACCEPTED'; removeContent: boolean } | { status: 'REJECTED'; rejectionReason: string };

export interface ContentReportTarget {
    readonly contentType: ReportableContentType;
    readonly contentId: string;
    readonly contentLabel: string;
}
