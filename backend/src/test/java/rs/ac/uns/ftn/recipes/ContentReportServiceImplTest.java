package rs.ac.uns.ftn.recipes;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.NotificationType;
import rs.ac.uns.ftn.recipes.model.ReportableContentType;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.NotificationRepository;
import rs.ac.uns.ftn.recipes.repository.UserRepository;
import rs.ac.uns.ftn.recipes.service.ContentReportService;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@Transactional
class ContentReportServiceImplTest {

    @Autowired
    private ContentReportService contentReportService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Test
    void createsAndListsReportsOnlyForTheirReporter() {
        User reporter = user("user");
        User otherUser = user("admin");

        ContentReportResponse created = contentReportService.create(request(), reporter);

        assertNotNull(created.getId());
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
        ContentReportResponse created = contentReportService.create(request(), reporter);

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
        ContentReportResponse created = contentReportService.create(request(), reporter);
        long unreadBefore = notificationRepository.countByRecipientIdAndReadFalse(reporter.getId());

        ContentReportResponse decided = contentReportService.decide(
                created.getId(),
                ContentReportStatus.ACCEPTED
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
                () -> contentReportService.decide(created.getId(), ContentReportStatus.REJECTED)
        );
        assertThrows(
                ResourceConflictException.class,
                () -> contentReportService.decide(created.getId(), ContentReportStatus.WITHDRAWN)
        );
    }

    private User user(String username) {
        return userRepository.findByUsername(username).orElseThrow();
    }

    private ContentReportRequest request() {
        ContentReportRequest request = new ContentReportRequest();
        request.setContentType(ReportableContentType.RECIPE);
        request.setContentId("17");
        request.setContentLabel("Test recipe");
        request.setReason("Unsafe instructions");
        return request;
    }
}
