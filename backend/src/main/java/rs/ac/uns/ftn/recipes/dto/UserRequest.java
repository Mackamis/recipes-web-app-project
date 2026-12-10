package rs.ac.uns.ftn.recipes.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import rs.ac.uns.ftn.recipes.model.DietaryPreference;
// dto koji stize sa frontenda pri registraciji
// validira se i ovde da ne bi neko poslao zahtev van angular forme
@Getter
@Setter
@NoArgsConstructor
public class UserRequest {

    @NotBlank(message = "Full name is required.")
    @Size(max = 60, message = "Full name can have at most 60 characters.")
    private String fullName;

    @NotBlank(message = "Username is required.")
    @Size(min = 3, max = 30, message = "Username must have 3-30 characters.")
    @Pattern(regexp = "^[a-zA-Z0-9._]+$",
            message = "Username can contain only letters, numbers, dots and underscores.")
    private String username;

    @NotBlank(message = "Email is required.")
    @Email(message = "Email is not valid.")
    private String email;

    @NotBlank(message = "Phone is required.")
    @Size(max = 20, message = "Phone number is too long.")
    private String phone;

    @NotBlank(message = "Region is required.")
    @Size(max = 60, message = "Region can have at most 60 characters.")
    private String region;

    @NotNull(message = "Dietary preference is required.")
    private DietaryPreference dietaryPreference;

    @Size(max = 200, message = "Bio can have at most 200 characters.")
    private String bio;

    private String profileImage;

    @NotBlank(message = "Password is required.")
    @Size(min = 8, message = "Password must have at least 8 characters.")
    @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
            message = "Password must contain at least one letter and one number.")
    private String password;
}