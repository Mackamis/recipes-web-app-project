package rs.ac.uns.ftn.recipes.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.sql.Timestamp;
import java.util.Collection;
import java.util.List;

// JPA entitet korisnika -> Hibernate na osnovu ove klase pravi tabelu "users" u H2 bazi.
// Klasa implementira UserDetails da bi Spring Security mogao direktno da je koristi pri loginu.

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User implements UserDetails {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // auto increment
    private Long id;

    @Column(name = "full_name", nullable = false, length = 60)
    private String fullName;

    @Column(name = "username", nullable = false, unique = true, length = 30)
    private String username;

    // lozinka ne ide u bazu
    @JsonIgnore
    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Column(name = "phone", nullable = false)
    private String phone;

    @Column(name = "region", nullable = false)
    private String region;

    @Enumerated(EnumType.STRING)
    @Column(name = "dietary_preference", nullable = false)
    private DietaryPreference dietaryPreference;

    @Column(name = "bio", length = 1000)
    private String bio;

    @Lob
    @Column(name = "profile_image")
    private String profileImage;

    @Column(name = "member_since", nullable = false, updatable = false)
    private Timestamp memberSince;

    @Column(name = "enabled")
    private boolean enabled;

    @Column(name = "last_password_reset_date")
    private Timestamp lastPasswordResetDate;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "user_role",
            joinColumns = @JoinColumn(name = "user_id", referencedColumnName = "id"),
            inverseJoinColumns = @JoinColumn(name = "role_id", referencedColumnName = "id"))
    private List<Role> roles;

    @PrePersist
    protected void onCreate() {
        if (memberSince == null) {
            memberSince = new Timestamp(System.currentTimeMillis());
        }
    }

    public void setPassword(String password) {
        this.lastPasswordResetDate = new Timestamp(System.currentTimeMillis());
        this.password = password;
    }

    @JsonIgnore
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return this.roles;
    }

    @JsonIgnore
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @JsonIgnore
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @JsonIgnore
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
}