package rs.ac.uns.ftn.recipes.model;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name = "catalog_entry", uniqueConstraints = @UniqueConstraint(columnNames = {"section", "name"}))
@Getter @Setter @NoArgsConstructor
public class CatalogEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String section;
    @Column(nullable = false, length = 60) private String name;
    @Column(length = 180) private String description;
}
