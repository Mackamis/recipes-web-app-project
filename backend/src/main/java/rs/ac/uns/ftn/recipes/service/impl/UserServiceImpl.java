package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import rs.ac.uns.ftn.recipes.dto.UserRequest;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.RoleRepository;
import rs.ac.uns.ftn.recipes.repository.UserRepository;
import rs.ac.uns.ftn.recipes.service.UserService;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public User findByUsername(String username) {
        return userRepository.findByUsername(username).orElse(null);
    }

    @Override
    public User save(UserRequest req) {
        User u = new User();
        u.setUsername(req.getUsername());
        // lozinka se čuva samo kao BCrypt hash
        u.setPassword(passwordEncoder.encode(req.getPassword()));
        u.setEmail(req.getEmail());
        u.setPhone(req.getPhone());
        u.setRegion(req.getRegion());
        u.setBio(req.getBio());
        u.setEnabled(true);
        u.setRoles(roleRepository.findByName("ROLE_USER"));
        return userRepository.save(u);
    }
}