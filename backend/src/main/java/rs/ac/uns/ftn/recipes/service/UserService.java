package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.ProfileUpdateRequest;
import rs.ac.uns.ftn.recipes.dto.UserRequest;
import rs.ac.uns.ftn.recipes.model.User;

public interface UserService {

    User findByUsername(String username);
    boolean usernameExists(String username);
    boolean emailExists(String email);
    User save(UserRequest userRequest);
    User updateProfile(Long userId, ProfileUpdateRequest request);
}