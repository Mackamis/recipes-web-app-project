package rs.ac.uns.ftn.recipes.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import rs.ac.uns.ftn.recipes.model.DietaryPreference;
import rs.ac.uns.ftn.recipes.model.User;

@Getter
@NoArgsConstructor
public class UserResponse {

    private Long id;
    private String fullName;
    private String username;
    private String email;
    private String phone;
    private String region;
    private DietaryPreference dietaryPreference;
    private String bio;
    private String profileImage;
    private String memberSince;
    private String role;

    public UserResponse(User user) {
        this.id = user.getId();
        this.fullName = user.getFullName();
        this.username = user.getUsername();
        this.email = user.getEmail();
        this.phone = user.getPhone();
        this.region = user.getRegion();
        this.dietaryPreference = user.getDietaryPreference();
        this.bio = user.getBio();
        this.profileImage = user.getProfileImage();
        this.memberSince = user.getMemberSince() != null
                ? user.getMemberSince().toInstant().toString()
                : null;
        boolean isAdmin = user.getRoles() != null && user.getRoles().stream()
                .anyMatch(role -> "ROLE_ADMIN".equals(role.getName()));
        this.role = isAdmin ? "ADMIN" : "USER";
    }
}