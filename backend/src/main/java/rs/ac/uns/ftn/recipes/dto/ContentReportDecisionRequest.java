package rs.ac.uns.ftn.recipes.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;

@Getter
@Setter
@NoArgsConstructor
public class ContentReportDecisionRequest {

    @NotNull(message = "A moderation decision is required.")
    private ContentReportStatus status;

    @Size(
        max = 500,
        message = "The rejection reason cannot exceed 500 characters."
    )
    private String rejectionReason;

    private boolean removeContent;
}
