package rs.ac.uns.ftn.recipes.controller;

import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rs.ac.uns.ftn.recipes.dto.UserResponse;
import rs.ac.uns.ftn.recipes.model.User;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
public class UserController {

    // GET /api/whoami  (zahteva header  Authorization: Bearer <token>)
    // vracamo token kao dto

    @GetMapping("/whoami")
    public UserResponse whoami(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return new UserResponse(user);
    }
}