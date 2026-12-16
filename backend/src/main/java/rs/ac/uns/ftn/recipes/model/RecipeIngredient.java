package rs.ac.uns.ftn.recipes.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "recipe_ingredient")
@Getter
@Setter
@NoArgsConstructor
public class RecipeIngredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ovo ce kasnije biti vezano za klasu ingredient koja nije jos implementirana
    @Column(name = "ingredient_name", nullable = false, length = 100)
    private String ingredient;

    @Column(name = "amount")
    private Double amount;

    @Column(name = "unit", length = 20)
    private String unit;

    // kom receptu pripada ovaj sastojak -> kolona recipe_id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    private Recipe recipe;
}