package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.UserRequest;
import rs.ac.uns.ftn.recipes.model.User;

public interface UserService {

    User findByUsername(String username);

    User save(UserRequest userRequest);
}