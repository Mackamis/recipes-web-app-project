package rs.ac.uns.ftn.recipes.controller;

import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rs.ac.uns.ftn.recipes.model.User;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
public class UserController {

    @GetMapping("/whoami")
    public User whoami(Authentication authentication) {
        return (User) authentication.getPrincipal();
    }
}