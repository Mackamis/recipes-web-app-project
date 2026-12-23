package rs.ac.uns.ftn.recipes.model;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor
public class CategoryProposal {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) private User author;
    private String item;
    private String name;
    @Column(length = 500) private String explanation;
    private String status = "PENDING";
    private String adminNote;
}
