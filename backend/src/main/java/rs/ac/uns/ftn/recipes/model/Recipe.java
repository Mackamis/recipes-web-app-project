package rs.ac.uns.ftn.recipes.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "recipe")
@Getter
@Setter
@NoArgsConstructor
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "average_rating")
    private Double averageRating;

    @Column(name = "rating_count", nullable = false)
    private int ratingCount;

    @Column(name = "servings", nullable = false)
    private Integer servings;

    @Column(name = "preparation_time", nullable = false)
    private Integer preparationTime;

    // ove stvari su zasad tekstualne, jer treba da se formiraju entiteti u bazi
    @Column(name = "meal_type", nullable = false, length = 50)
    private String mealType;

    @Column(name = "dish_type", nullable = false, length = 50)
    private String dishType;

    @Column(name = "diet_type", nullable = false, length = 50)
    private String dietType;

    @Column(name = "origin", length = 200)
    private String origin;

    @Column(name = "story", length = 5000)
    private String story;

    @Lob
    @Column(name = "cover_image")
    private String coverImage;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private RecipeStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(name = "author_region", length = 60)
    private String authorRegion;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Timestamp createdAt;

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<RecipeIngredient> ingredients = new ArrayList<>();

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("stepOrder ASC")
    private List<RecipeStep> steps = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = new Timestamp(System.currentTimeMillis());
        }
    }

    public void addIngredient(RecipeIngredient ingredient) {
        ingredient.setRecipe(this);
        this.ingredients.add(ingredient);
    }

    public void addStep(RecipeStep step) {
        step.setRecipe(this);
        this.steps.add(step);
    }
}