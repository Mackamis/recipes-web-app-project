package rs.ac.uns.ftn.recipes.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rs.ac.uns.ftn.recipes.dto.JwtAuthenticationRequest;
import rs.ac.uns.ftn.recipes.dto.UserRequest;
import rs.ac.uns.ftn.recipes.dto.UserResponse;
import rs.ac.uns.ftn.recipes.dto.UserTokenState;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.UserService;
import rs.ac.uns.ftn.recipes.util.TokenUtils;

// javni endpointovi za registraciju i login
@RestController
@RequestMapping(value = "/auth", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuthenticationController {

    @Autowired
    private TokenUtils tokenUtils;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    // POST /auth/login
    // telo zahteva: { "username": "marko" ili "marko@mail.com", "password": "..." }
    @PostMapping("/login")
    public ResponseEntity<UserTokenState> createAuthenticationToken(@RequestBody JwtAuthenticationRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // pravimo JWT token za ulogovanog korisnika i vracamo ga frontendu
        User user = (User) authentication.getPrincipal();
        String jwt = tokenUtils.generateToken(user);
        int expiresIn = tokenUtils.getExpiredIn();

        return ResponseEntity.ok(new UserTokenState(jwt, expiresIn));
    }

    // POST /auth/signup
    // telo zahteva: svi podaci sa forme za registraciju
    @PostMapping("/signup")
    public ResponseEntity<UserResponse> addUser(@Valid @RequestBody UserRequest userRequest) {
        if (userService.usernameExists(userRequest.getUsername())) {
            throw new ResourceConflictException("Username is taken.");
        }
        if (userService.emailExists(userRequest.getEmail())) {
            throw new ResourceConflictException("Email is already registered.");
        }

        User user = userService.save(userRequest);

        return new ResponseEntity<>(new UserResponse(user), HttpStatus.CREATED);
    }
}