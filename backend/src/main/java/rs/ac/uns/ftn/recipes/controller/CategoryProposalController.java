package rs.ac.uns.ftn.recipes.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import rs.ac.uns.ftn.recipes.model.*;
import rs.ac.uns.ftn.recipes.repository.*;
import rs.ac.uns.ftn.recipes.service.NotificationService;

@RestController @RequestMapping("/api/category-proposals") @Transactional
public class CategoryProposalController {
    public record Request(String item, String name, String explanation) {}
    public record Decision(String status, String note) {}
    public record View(Long id, String author, String item, String name, String explanation, String status, String adminNote) {}
    private final CategoryProposalRepository proposals;
    private final UserRepository users;
    private final NotificationService notifications;
    private final CatalogEntryRepository catalog;

    public CategoryProposalController(CategoryProposalRepository p, UserRepository u, NotificationService n, CatalogEntryRepository c) {
        catalog = c;
        proposals = p; users = u; notifications = n;
    }

    @GetMapping
    public List<View> list(Authentication auth) {
        User me = (User) auth.getPrincipal();
        return proposals.findAll().stream()
                .filter(p -> isAdmin(me) || p.getAuthor().getId().equals(me.getId()))
                .map(this::view).toList();
    }

    @PostMapping
    public View create(@RequestBody Request r, Authentication auth) {
        if (r.item() == null || r.item().isBlank() || r.name() == null || r.name().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item and name are required.");
        CategoryProposal p = new CategoryProposal();
        p.setAuthor((User) auth.getPrincipal());
        p.setItem(r.item().trim());
        p.setName(r.name().trim());
        p.setExplanation(r.explanation());
        proposals.save(p);
        users.findAll().stream().filter(this::isAdmin).forEach(a -> notify(a, "New category proposal", p.getName()));
        return view(p);
    }

    @PatchMapping("/{id}") @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public View decide(@PathVariable Long id, @RequestBody Decision d) {
        CategoryProposal p = proposals.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!"PENDING".equals(p.getStatus())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Already decided.");
        if (d.status() == null || !List.of("ACCEPTED", "REJECTED", "ALTERNATIVE").contains(d.status()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        p.setStatus(d.status());
        p.setAdminNote(d.note());
        if ("ACCEPTED".equals(d.status()) && !catalog.existsBySectionAndNameIgnoreCase("foodCategories", p.getName())) {
            CatalogEntry entry = new CatalogEntry();
            entry.setSection("foodCategories");
            entry.setName(p.getName());
            catalog.save(entry);
        }
        notify(p.getAuthor(), "Category proposal " + d.status().toLowerCase(),
                p.getName() + (d.note() == null || d.note().isBlank() ? "" : ": " + d.note()));
        return view(p);
    }

    private void notify(User to, String title, String message) {
        notifications.createForUser(to, NotificationType.CATEGORY_PROPOSAL, title, message, "/category-proposals");
    }
    private boolean isAdmin(User u) {
        return u.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
    private View view(CategoryProposal p) {
        return new View(p.getId(), p.getAuthor().getUsername(), p.getItem(), p.getName(), p.getExplanation(), p.getStatus(), p.getAdminNote());
    }
}
