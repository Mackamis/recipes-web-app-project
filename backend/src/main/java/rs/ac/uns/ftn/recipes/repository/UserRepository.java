package rs.ac.uns.ftn.recipes.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rs.ac.uns.ftn.recipes.model.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByUsername(String username);
    boolean existsByEmailIgnoreCase(String email);
}