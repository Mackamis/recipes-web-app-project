package rs.ac.uns.ftn.recipes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import rs.ac.uns.ftn.recipes.model.ReportableContentType;

@Getter
@Setter
@NoArgsConstructor
public class ContentReportRequest {

    @NotNull(message = "Content type is required.")
    private ReportableContentType contentType;

    @NotBlank(message = "Content ID is required.")
    @Size(max = 100, message = "Content ID can have at most 100 characters.")
    private String contentId;

    @NotBlank(message = "Content label is required.")
    @Size(max = 200, message = "Content label can have at most 200 characters.")
    private String contentLabel;

    @NotBlank(message = "A report reason is required.")
    @Size(max = 1000, message = "A report reason can have at most 1000 characters.")
    private String reason;
}
