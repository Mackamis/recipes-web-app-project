package rs.ac.uns.ftn.recipes.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class JwtAuthenticationRequest {
    private String username;
    private String password;
}