package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.ProfileUpdateRequest;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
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
    public boolean usernameExists(String username) {
        return userRepository.existsByUsername(username.trim());
    }

    @Override
    public boolean emailExists(String email) {
        return userRepository.existsByEmailIgnoreCase(email.trim());
    }

    @Override
    public User save(UserRequest req) {
        User u = new User();

        u.setFullName(req.getFullName().trim());
        u.setUsername(req.getUsername().trim());
        u.setEmail(req.getEmail().trim());
        u.setPhone(req.getPhone().trim());
        u.setRegion(req.getRegion().trim());
        u.setDietaryPreference(req.getDietaryPreference());
        u.setBio(req.getBio() == null ? "" : req.getBio().trim());
        u.setProfileImage(req.getProfileImage());
        // lozinka se čuva samo kao BCrypt hash
        u.setPassword(passwordEncoder.encode(req.getPassword()));
        u.setEnabled(true);
        u.setRoles(roleRepository.findByName("ROLE_USER"));
        // memberSince se postavlja automatski u User.onCreate() (@PrePersist)
        return userRepository.save(u);
    }

    @Override
    @Transactional
    public User updateProfile(Long userId, ProfileUpdateRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found."));

        user.setRegion(req.getRegion().trim());
        user.setBio(req.getBio() == null ? "" : req.getBio().trim());
        user.setProfileImage(req.getProfileImage()); // null = korisnik je uklonio sliku

        return userRepository.save(user);
    }
}