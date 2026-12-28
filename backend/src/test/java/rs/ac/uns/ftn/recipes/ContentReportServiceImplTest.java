package rs.ac.uns.ftn.recipes;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.controller.ContentReportController;
import rs.ac.uns.ftn.recipes.dto.ContentReportDecisionRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.NotificationType;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;
import rs.ac.uns.ftn.recipes.model.ReportableContentType;
import rs.ac.uns.ftn.recipes.repository.RecipeRepository;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.NotificationRepository;
import rs.ac.uns.ftn.recipes.repository.UserRepository;
import rs.ac.uns.ftn.recipes.service.ContentReportService;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@Transactional
class ContentReportServiceImplTest {

    @Autowired
    private ContentReportService contentReportService;

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private ContentReportController controller;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Test
    void createsAndListsReportsOnlyForTheirReporter() {
        User reporter = user("user");
        User otherUser = user("admin");

        ContentReportResponse created = contentReportService.create(request(recipe()), reporter);

        assertNotNull(created.getId());
        assertEquals("Test recipe", created.getContentLabel());
        assertEquals(ContentReportStatus.NEW, created.getStatus());
        assertEquals("user", created.getSubmittedBy());
        assertNotNull(created.getSubmittedAt());
        assertEquals(1, contentReportService.findMine(reporter).size());
        assertEquals(0, contentReportService.findMine(otherUser).size());
    }

    @Test
    void reporterCanWithdrawOnlyTheirNewReport() {
        User reporter = user("user");
        User otherUser = user("admin");
        ContentReportResponse created = contentReportService.create(request(recipe()), reporter);

        assertThrows(
                ResourceNotFoundException.class,
                () -> contentReportService.withdraw(created.getId(), otherUser)
        );
        assertEquals(
                ContentReportStatus.WITHDRAWN,
                contentReportService.withdraw(created.getId(), reporter).getStatus()
        );
        assertThrows(
                ResourceConflictException.class,
                () -> contentReportService.withdraw(created.getId(), reporter)
        );
    }

    @Test
    void moderationDecisionNotifiesReporterAndCannotBeRepeated() {
        User reporter = user("user");
        ContentReportResponse created = contentReportService.create(request(recipe()), reporter);
        long unreadBefore = notificationRepository.countByRecipientIdAndReadFalse(reporter.getId());

        ContentReportResponse decided = contentReportService.decide(
                created.getId(),
                decision(ContentReportStatus.ACCEPTED, false, null)
        );

        assertEquals(ContentReportStatus.ACCEPTED, decided.getStatus());
        assertEquals(
                unreadBefore + 1,
                notificationRepository.countByRecipientIdAndReadFalse(reporter.getId())
        );
        assertEquals(
                NotificationType.REPORT,
                notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(reporter.getId())
                        .get(0)
                        .getType()
        );
        assertThrows(
                ResourceConflictException.class,
                () -> contentReportService.decide(created.getId(), decision(ContentReportStatus.REJECTED, false, "Duplicate"))
        );
        assertThrows(
                ResourceConflictException.class,
                () -> contentReportService.decide(created.getId(), decision(ContentReportStatus.WITHDRAWN, false, null))
        );
    }

    @Test
    @WithMockUser
    void regularUsersCannotModerate() {
        assertThrows(AccessDeniedException.class, controller::getReportsForModeration);
        assertThrows(AccessDeniedException.class, () -> controller.getReportForModeration(1L));
        assertThrows(AccessDeniedException.class, () -> controller.decideReport(1L,
                decision(ContentReportStatus.ACCEPTED, true, null)));
    }

    @Test
    void rejectionRequiresReasonAndCannotRemoveContent() {
        User reporter = user("user");
        Long id = contentReportService.create(request(recipe()), reporter).getId();
        assertThrows(ResourceConflictException.class, () -> contentReportService.decide(id,
                decision(ContentReportStatus.REJECTED, false, "  ")));
        assertThrows(ResourceConflictException.class, () -> contentReportService.decide(id,
                decision(ContentReportStatus.REJECTED, true, "Duplicate")));
        contentReportService.decide(id, decision(ContentReportStatus.REJECTED, false, " Duplicate "));
        assertEquals("Duplicate", contentReportService.findMine(reporter).get(0).getRejectionReason());
        assertTrue(notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(reporter.getId())
                .get(0).getMessage().contains("Duplicate"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void removalNotifiesBothUsersAndLeavesOtherReportsOpen() {
        Recipe recipe = recipe();
        Long id = report(recipe, ReportableContentType.RECIPE);
        Long otherId = report(recipe, ReportableContentType.RECIPE);
        Long authorId = recipe.getAuthor().getId();
        Long reporterId = user("user").getId();
        long authorBefore = notificationRepository.countByRecipientIdAndReadFalse(authorId);
        long reporterBefore = notificationRepository.countByRecipientIdAndReadFalse(reporterId);
        assertEquals(recipe.getId(), controller.getReportForModeration(id).recipe().getId());
        assertTrue(controller.decideReport(id, decision(ContentReportStatus.ACCEPTED, true, null)).isContentRemoved());
        recipeRepository.flush();
        assertFalse(recipeRepository.existsById(recipe.getId()));
        assertEquals(authorBefore + 1, notificationRepository.countByRecipientIdAndReadFalse(authorId));
        assertEquals(reporterBefore + 1, notificationRepository.countByRecipientIdAndReadFalse(reporterId));
        assertEquals(ContentReportStatus.NEW, controller.getReportForModeration(otherId).report().getStatus());
        assertNull(controller.getReportForModeration(otherId).recipe());
    }

    @Test
    void photoRemovalKeepsRecipe() {
        Recipe recipe = recipe();
        Long id = report(recipe, ReportableContentType.PHOTO);
        assertEquals("original", contentReportService.getForModeration(id).recipe().getCoverImage());
        contentReportService.decide(id, decision(ContentReportStatus.ACCEPTED, true, null));
        recipeRepository.flush();
        assertNull(recipeRepository.findById(recipe.getId()).orElseThrow().getCoverImage());
    }

    @Test
    void replacementPhotoCannotBeRemovedByAnOldReport() {
        Recipe recipe = recipe();
        Long id = report(recipe, ReportableContentType.PHOTO);
        recipe.setCoverImage("replacement");
        assertUnavailable(id);
        assertEquals("replacement", recipe.getCoverImage());
    }

    @Test
    void unavailableTargetsCanStillBeReviewedWithoutRemoval() {
        Recipe recipe = recipe();
        assertUnavailable(report(recipe, ReportableContentType.COMMENT));
        Long id = report(recipe, ReportableContentType.RECIPE);
        recipe.setStatus(RecipeStatus.DRAFT);
        assertUnavailable(id);
        assertFalse(contentReportService.decide(id, decision(ContentReportStatus.ACCEPTED, false, null))
                .isContentRemoved());
    }

    @Test
    void rejectsMockMissingAndUnpublishedRecipes() {
        Recipe recipe = recipe();
        User reporter = user("user");
        ContentReportRequest request = request(recipe);
        request.setContentId("chicken-strips");
        assertThrows(ResourceNotFoundException.class, () -> contentReportService.create(request, reporter));
        request.setContentId("999999999");
        assertThrows(ResourceNotFoundException.class, () -> contentReportService.create(request, reporter));
        recipe.setStatus(RecipeStatus.DRAFT);
        assertThrows(ResourceNotFoundException.class, () -> report(recipe, ReportableContentType.RECIPE));
        assertThrows(ResourceNotFoundException.class, () -> report(recipe, ReportableContentType.PHOTO));
        assertTrue(contentReportService.findMine(reporter).isEmpty());
    }

    @Test
    void rejectsMissingCoverPhoto() {
        Recipe recipe = recipe();
        recipe.setCoverImage(null);
        assertThrows(ResourceNotFoundException.class, () -> report(recipe, ReportableContentType.PHOTO));
    }

    private void assertUnavailable(Long id) {
        assertNull(contentReportService.getForModeration(id).recipe());
        assertThrows(ResourceConflictException.class, () -> contentReportService.decide(id,
                decision(ContentReportStatus.ACCEPTED, true, null)));
        assertEquals(ContentReportStatus.NEW, contentReportService.getForModeration(id).report().getStatus());
    }

    private Long report(Recipe recipe, ReportableContentType type) {
        ContentReportRequest request = request(recipe);
        request.setContentType(type);
        return contentReportService.create(request, user("user")).getId();
    }

    private Recipe recipe() {
        Recipe recipe = new Recipe();
        recipe.setAuthor(user("admin"));
        recipe.setName("Test recipe");
        recipe.setServings(2);
        recipe.setPreparationTime(10);
        recipe.setMealType("Lunch");
        recipe.setDishType("Soup");
        recipe.setDietType("Vegan");
        recipe.setCoverImage("original");
        recipe.setStatus(RecipeStatus.PUBLISHED);
        return recipeRepository.save(recipe);
    }

    private ContentReportDecisionRequest decision(ContentReportStatus status, boolean remove, String reason) {
        ContentReportDecisionRequest request = new ContentReportDecisionRequest();
        request.setStatus(status);
        request.setRemoveContent(remove);
        request.setRejectionReason(reason);
        return request;
    }

    private User user(String username) {
        return userRepository.findByUsername(username).orElseThrow();
    }

    private ContentReportRequest request(Recipe recipe) {
        ContentReportRequest request = new ContentReportRequest();
        request.setContentType(ReportableContentType.RECIPE);
        request.setContentId(recipe.getId().toString());
        request.setContentLabel("Client-supplied label");
        request.setReason("Unsafe instructions");
        return request;
    }
}
