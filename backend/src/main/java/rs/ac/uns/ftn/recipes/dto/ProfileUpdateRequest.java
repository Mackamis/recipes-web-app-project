package rs.ac.uns.ftn.recipes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ProfileUpdateRequest {

    @NotBlank(message = "Region is required.")
    @Size(max = 60, message = "Region can have at most 60 characters.")
    private String region;
    
    @Size(max = 200, message = "Bio can have at most 200 characters.")
    private String bio;

    @Size(max = 1_500_000, message = "Image must be smaller than 1 MB.")
    private String profileImage;
}