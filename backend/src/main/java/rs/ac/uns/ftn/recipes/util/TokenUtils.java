package rs.ac.uns.ftn.recipes.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import rs.ac.uns.ftn.recipes.model.User;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class TokenUtils {

    @Value("${app.jwt.issuer}")
    private String appName;

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration-ms}")
    private int expiresIn;

    private static final String AUDIENCE_WEB = "web";

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(User user) {
        return Jwts.builder()
                .issuer(appName)
                .subject(user.getUsername())
                .audience().add(AUDIENCE_WEB).and()
                .issuedAt(new Date())
                .claim("roles", user.getRoles().toString())
                .expiration(new Date(System.currentTimeMillis() + expiresIn))
                .signWith(getSigningKey())
                .compact();
    }

    // Token se šalje u headeru: Authorization: Bearer <token>
    public String getToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }

    private Claims getAllClaimsFromToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException ex) {
            throw ex;
        } catch (Exception e) {
            return null;
        }
    }

    public String getUsernameFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return claims == null ? null : claims.getSubject();
    }

    public Date getIssuedAtDateFromToken(String token) {
        Claims claims = getAllClaimsFromToken(token);
        return claims == null ? null : claims.getIssuedAt();
    }

    public Boolean validateToken(String token, UserDetails userDetails) {
        User user = (User) userDetails;
        String username = getUsernameFromToken(token);
        Date created = getIssuedAtDateFromToken(token);

        return username != null
                && created != null
                && username.equals(userDetails.getUsername())
                && !isCreatedBeforeLastPasswordReset(created, user.getLastPasswordResetDate());
    }

    // Poredimo u sekundama
    private boolean isCreatedBeforeLastPasswordReset(Date created, Date lastPasswordReset) {
        return lastPasswordReset != null
                && created.getTime() / 1000 < lastPasswordReset.getTime() / 1000;
    }

    public int getExpiredIn() {
        return expiresIn;
    }
}