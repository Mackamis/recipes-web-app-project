package rs.ac.uns.ftn.recipes.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import rs.ac.uns.ftn.recipes.model.CatalogEntry;
import rs.ac.uns.ftn.recipes.repository.CatalogEntryRepository;

@RestController @RequestMapping("/api/catalog")
public class CatalogController {
    private static final List<String> SECTIONS = List.of("mealTypes", "dishTypes", "dietaryTypes", "foodCategories", "allergens");
    private final CatalogEntryRepository entries;

    public CatalogController(CatalogEntryRepository entries) { this.entries = entries; }

    @GetMapping
    public List<CatalogEntry> list() { return entries.findAll(); }

    @PostMapping @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public CatalogEntry create(@RequestBody CatalogEntry body) {
        body.setId(null);
        return save(body, body);
    }

    @PutMapping("/{id}") @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public CatalogEntry update(@PathVariable Long id, @RequestBody CatalogEntry body) {
        return save(find(id), body);
    }

    @DeleteMapping("/{id}") @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public void delete(@PathVariable Long id) { entries.delete(find(id)); }

    private CatalogEntry find(Long id) {
        return entries.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private CatalogEntry save(CatalogEntry target, CatalogEntry body) {
        String name = body.getName() == null ? "" : body.getName().trim();
        if (name.isEmpty() || !SECTIONS.contains(body.getSection()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        boolean renamed = target.getId() == null || !name.equalsIgnoreCase(target.getName());
        if (renamed && entries.existsBySectionAndNameIgnoreCase(body.getSection(), name))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        target.setSection(body.getSection());
        target.setName(name);
        target.setDescription(body.getDescription());
        return entries.save(target);
    }
}
