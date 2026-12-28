package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.ContentReportDecisionRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportDetails;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.ContentReport;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.NotificationType;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;
import rs.ac.uns.ftn.recipes.model.ReportableContentType;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.RecipeRepository;
import rs.ac.uns.ftn.recipes.repository.ContentReportRepository;
import rs.ac.uns.ftn.recipes.service.ContentReportService;
import rs.ac.uns.ftn.recipes.service.NotificationService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@Service
public class ContentReportServiceImpl implements ContentReportService {

    private final ContentReportRepository contentReportRepository;
    private final NotificationService notificationService;
    private final RecipeRepository recipeRepository;

    public ContentReportServiceImpl(
            ContentReportRepository contentReportRepository,
            RecipeRepository recipeRepository,
            NotificationService notificationService) {
        this.recipeRepository = recipeRepository;
        this.contentReportRepository = contentReportRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public ContentReportResponse create(ContentReportRequest request, User reporter) {
        ContentReport report = new ContentReport();
        report.setContentType(request.getContentType());
        report.setContentId(request.getContentId().trim());
        if (report.getContentType() == ReportableContentType.COMMENT) {
            report.setContentLabel(request.getContentLabel().trim());
        } else {
            Recipe recipe = publishedRecipe(report, false)
                    .orElseThrow(() -> new ResourceNotFoundException("Published recipe not found."));
            report.setContentId(recipe.getId().toString());
            report.setContentLabel(recipe.getName());
            if (report.getContentType() == ReportableContentType.PHOTO) {
                String cover = recipe.getCoverImage();
                if (cover == null || cover.isBlank()) {
                    throw new ResourceNotFoundException("Recipe cover photo not found.");
                }
                report.setContentLabel("Photo on " + recipe.getName());
                report.setReportedPhotoHash(photoHash(cover));
            }
        }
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
    @Transactional(readOnly = true)
    public ContentReportDetails getForModeration(Long reportId) {
        ContentReport report = contentReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        RecipeResponse recipe = reportedContent(report, false).map(RecipeResponse::new).orElse(null);
        return new ContentReportDetails(toResponse(report), recipe);
    }

    @Override
    @Transactional
    public ContentReportResponse decide(Long reportId, ContentReportDecisionRequest request) {
        ContentReportStatus status = request.getStatus();
        if (status != ContentReportStatus.ACCEPTED && status != ContentReportStatus.REJECTED) {
            throw new ResourceConflictException("A report decision must be accepted or rejected.");
        }

        String reason = request.getRejectionReason();
        if (status == ContentReportStatus.REJECTED) {
            if (reason == null || reason.isBlank()) {
                throw new ResourceConflictException("A rejection reason is required.");
            }
            if (request.isRemoveContent()) {
                throw new ResourceConflictException("Only accepted reports can remove content.");
            }
        }

        ContentReport report = contentReportRepository.findForDecisionById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        if (report.getStatus() != ContentReportStatus.NEW) {
            throw new ResourceConflictException("Only new reports can be reviewed.");
        }

        if (request.isRemoveContent()) {
            removeContent(report);
            report.setContentRemoved(true);
        }
        if (status == ContentReportStatus.REJECTED) {
            report.setRejectionReason(reason.strip());
        }
        report.setStatus(status);
        ContentReport saved = contentReportRepository.save(report);

        String decision = status == ContentReportStatus.ACCEPTED
                ? "accepted." : "rejected. Reason: " + saved.getRejectionReason();
        notificationService.createForUser(
                saved.getReporter(),
                NotificationType.REPORT,
                "Report reviewed",
                "Your report about " + saved.getContentLabel() + " was " + decision,
                "/reports"
        );

        return toResponse(saved);
    }

    private void removeContent(ContentReport report) {
        Recipe recipe = reportedContent(report, true)
                .orElseThrow(() -> new ResourceConflictException("Reported content is no longer available."));
        String subject;
        if (report.getContentType() == ReportableContentType.PHOTO) {
            recipe.setCoverImage(null);
            subject = "the cover photo of your recipe";
        } else {
            recipeRepository.delete(recipe);
            subject = "your recipe";
        }
        notificationService.createForUser(recipe.getAuthor(), NotificationType.REPORT, "Content removed",
                "An administrator removed " + subject + " \"" + recipe.getName() + "\".", "/profile");
    }

    private Optional<Recipe> reportedContent(ContentReport report, boolean forRemoval) {
        return publishedRecipe(report, forRemoval).filter(recipe -> switch (report.getContentType()) {
            case RECIPE -> true;
            case PHOTO -> report.getReportedPhotoHash() != null && recipe.getCoverImage() != null
                    && report.getReportedPhotoHash().equals(photoHash(recipe.getCoverImage()));
            case COMMENT -> false;
        });
    }

    private Optional<Recipe> publishedRecipe(ContentReport report, boolean forRemoval) {
        if (report.getContentType() == ReportableContentType.COMMENT || !report.getContentId().matches("[0-9]+")) {
            return Optional.empty();
        }
        try {
            long id = Long.parseLong(report.getContentId());
            return (forRemoval ? recipeRepository.findForRemovalById(id) : recipeRepository.findById(id))
                    .filter(recipe -> recipe.getStatus() == RecipeStatus.PUBLISHED);
        } catch (NumberFormatException ex) {
            return Optional.empty();
        }
    }

    // Photo reports identify a recipe, not a specific revision of its cover image.
    private String photoHash(String image) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(image.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private ContentReportResponse toResponse(ContentReport report) {
        return new ContentReportResponse(report);
    }
}
