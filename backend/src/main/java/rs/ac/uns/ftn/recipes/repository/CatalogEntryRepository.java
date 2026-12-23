package rs.ac.uns.ftn.recipes.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import rs.ac.uns.ftn.recipes.model.CatalogEntry;
public interface CatalogEntryRepository extends JpaRepository<CatalogEntry, Long> {
    boolean existsBySectionAndNameIgnoreCase(String section, String name);
}
