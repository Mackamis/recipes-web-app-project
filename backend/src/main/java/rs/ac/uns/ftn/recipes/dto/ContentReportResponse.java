package rs.ac.uns.ftn.recipes.dto;

import java.time.Instant;
import lombok.Getter;
import rs.ac.uns.ftn.recipes.model.ContentReport;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.ReportableContentType;

@Getter
public class ContentReportResponse {

    private final Long id;
    private final ReportableContentType contentType;
    private final String contentId;
    private final String contentLabel;
    private final String reason;
    private final String submittedBy;
    private final Instant submittedAt;
    private final ContentReportStatus status;
    private final String rejectionReason;
    private final boolean contentRemoved;

    public ContentReportResponse(ContentReport report) {
        this.id = report.getId();
        this.contentType = report.getContentType();
        this.contentId = report.getContentId();
        this.contentLabel = report.getContentLabel();
        this.reason = report.getReason();
        this.submittedBy = report.getReporter().getUsername();
        this.submittedAt = report.getSubmittedAt();
        this.status = report.getStatus();
        this.rejectionReason = report.getRejectionReason();
        this.contentRemoved = report.isContentRemoved();
    }
}
