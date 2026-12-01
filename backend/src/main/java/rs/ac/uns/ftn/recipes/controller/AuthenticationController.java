package rs.ac.uns.ftn.recipes.controller;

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
import rs.ac.uns.ftn.recipes.dto.UserTokenState;
import rs.ac.uns.ftn.recipes.exception.ResourceConflictException;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.UserService;
import rs.ac.uns.ftn.recipes.util.TokenUtils;

@RestController
@RequestMapping(value = "/auth", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuthenticationController {

    @Autowired
    private TokenUtils tokenUtils;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    // Ako su kredencijali pogrešni, authenticate() baca izuzetak i login ne uspeva
    @PostMapping("/login")
    public ResponseEntity<UserTokenState> createAuthenticationToken(@RequestBody JwtAuthenticationRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = (User) authentication.getPrincipal();
        String jwt = tokenUtils.generateToken(user);
        int expiresIn = tokenUtils.getExpiredIn();

        return ResponseEntity.ok(new UserTokenState(jwt, expiresIn));
    }

    @PostMapping("/signup")
    public ResponseEntity<User> addUser(@RequestBody UserRequest userRequest) {
        if (userService.findByUsername(userRequest.getUsername()) != null) {
            throw new ResourceConflictException("Username already exists");
        }
        User user = userService.save(userRequest);
        return new ResponseEntity<>(user, HttpStatus.CREATED);
    }
}