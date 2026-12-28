package rs.ac.uns.ftn.recipes.security.auth;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.filter.OncePerRequestFilter;
import rs.ac.uns.ftn.recipes.util.TokenUtils;

import java.io.IOException;

public class TokenAuthenticationFilter extends OncePerRequestFilter {

    private final TokenUtils tokenUtils;
    private final UserDetailsService userDetailsService;

    public TokenAuthenticationFilter(TokenUtils tokenUtils, UserDetailsService userDetailsService) {
        this.tokenUtils = tokenUtils;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        // 1. token iz zahteva
        String authToken = tokenUtils.getToken(request);

        try {
            if (authToken != null && !authToken.isEmpty()) {
                // 2. username iz tokena
                String username = tokenUtils.getUsernameFromToken(authToken);

                if (username != null) {
                    // 3. korisnik iz baze
                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                    // 4. provera tokena i 5. postavljanje autentifikacije
                    if (tokenUtils.validateToken(authToken, userDetails)) {
                        TokenBasedAuthentication authentication = new TokenBasedAuthentication(userDetails);
                        authentication.setToken(authToken);
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                    }
                }
            }
        } catch (ExpiredJwtException ex) {
            logger.debug("Token expired!");
        } catch (UsernameNotFoundException ex) {
            logger.debug("User from token does not exist!");
        }

        chain.doFilter(request, response);
    }
}