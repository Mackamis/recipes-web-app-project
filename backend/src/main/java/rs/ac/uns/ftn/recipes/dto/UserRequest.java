package rs.ac.uns.ftn.recipes.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UserRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
    private String region;
    private String bio;
}