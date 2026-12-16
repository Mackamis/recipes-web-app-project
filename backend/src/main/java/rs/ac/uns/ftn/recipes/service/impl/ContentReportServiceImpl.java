package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.ContentReport;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.NotificationType;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.ContentReportRepository;
import rs.ac.uns.ftn.recipes.service.ContentReportService;
import rs.ac.uns.ftn.recipes.service.NotificationService;

import java.util.List;

@Service
public class ContentReportServiceImpl implements ContentReportService {

    private final ContentReportRepository contentReportRepository;
    private final NotificationService notificationService;

    public ContentReportServiceImpl(
            ContentReportRepository contentReportRepository,
            NotificationService notificationService) {
        this.contentReportRepository = contentReportRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public ContentReportResponse create(ContentReportRequest request, User reporter) {
        ContentReport report = new ContentReport();
        report.setContentType(request.getContentType());
        report.setContentId(request.getContentId().trim());
        report.setContentLabel(request.getContentLabel().trim());
        report.setReason(request.getReason().trim());
        report.setReporter(reporter);
        report.setStatus(ContentReportStatus.NEW);
        return toResponse(contentReportRepository.save(report));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContentReportResponse> findMine(User reporter) {
        return contentReportRepository.findAllByReporterIdOrderBySubmittedAtDesc(reporter.getId())
                .stream()
                .map(ContentReportResponse::new)
                .toList();
    }

    @Override
    @Transactional
    public ContentReportResponse withdraw(Long reportId, User reporter) {
        ContentReport report = contentReportRepository.findByIdAndReporterId(reportId, reporter.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        if (report.getStatus() != ContentReportStatus.NEW) {
            throw new ResourceConflictException("Only new reports can be withdrawn.");
        }

        report.setStatus(ContentReportStatus.WITHDRAWN);
        return toResponse(contentReportRepository.save(report));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContentReportResponse> findAllForModeration() {
        return contentReportRepository.findAllByOrderBySubmittedAtDesc()
                .stream()
                .map(ContentReportResponse::new)
                .toList();
    }

    @Override
    @Transactional
    public ContentReportResponse decide(Long reportId, ContentReportStatus status) {
        if (status != ContentReportStatus.ACCEPTED && status != ContentReportStatus.REJECTED) {
            throw new ResourceConflictException("A report decision must be accepted or rejected.");
        }

        ContentReport report = contentReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        if (report.getStatus() != ContentReportStatus.NEW) {
            throw new ResourceConflictException("Only new reports can be reviewed.");
        }

        report.setStatus(status);
        ContentReport saved = contentReportRepository.save(report);

        String decision = status == ContentReportStatus.ACCEPTED ? "accepted" : "rejected";
        notificationService.createForUser(
                saved.getReporter(),
                NotificationType.REPORT,
                "Report reviewed",
                "Your report about " + saved.getContentLabel() + " was " + decision + ".",
                "/reports"
        );

        return toResponse(saved);
    }

    private ContentReportResponse toResponse(ContentReport report) {
        return new ContentReportResponse(report);
    }
}
