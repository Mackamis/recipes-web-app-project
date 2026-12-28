package rs.ac.uns.ftn.recipes.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rs.ac.uns.ftn.recipes.dto.ProfileUpdateRequest;
import rs.ac.uns.ftn.recipes.dto.UserResponse;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.UserService;

@RestController
@RequestMapping(value = "/api", produces = MediaType.APPLICATION_JSON_VALUE)
public class UserController {

    @Autowired
    private UserService userService;

    // GET /api/whoami  (zahteva header  Authorization: Bearer <token>)
    // vraca podatke prijavljenog korisnika kao DTO, bez lozinke
    @GetMapping("/whoami")
    public UserResponse whoami(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return new UserResponse(user);
    }

    // PUT /api/profile  (zahteva header  Authorization: Bearer <token>)
    @PutMapping("/profile")
    public UserResponse updateProfile(@Valid @RequestBody ProfileUpdateRequest request, Authentication authentication) {
        // id uzimamo iz tokena, a ne iz zahteva, pa niko ne moze da izmeni tudji profil
        User currentUser = (User) authentication.getPrincipal();
        User updated = userService.updateProfile(currentUser.getId(), request);
        return new UserResponse(updated);
    }
}