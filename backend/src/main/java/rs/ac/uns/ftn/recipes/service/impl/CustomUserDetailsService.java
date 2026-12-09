package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import rs.ac.uns.ftn.recipes.repository.UserRepository;

// poziva se kada treba ucitati korisnika iz baze (pri loginu i pri svakom zahtevu sa tokenom)
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        String value = usernameOrEmail == null ? "" : usernameOrEmail.trim();

        return userRepository.findByUsername(value)
                .or(() -> userRepository.findByEmailIgnoreCase(value))
                .orElseThrow(() -> new UsernameNotFoundException(
                        "No user found with username or email '" + value + "'."));
    }
}