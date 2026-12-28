package rs.ac.uns.ftn.recipes.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeIngredient;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;
import rs.ac.uns.ftn.recipes.model.RecipeStep;

import java.util.List;

@Getter
@NoArgsConstructor
public class RecipeResponse {

    private Long id;
    private String name;
    private Double averageRating;
    private int ratingCount;
    private Integer servings;
    private Integer time;
    private String mealType;
    private String dishType;
    private String dietType;
    private String origin;
    private String story;
    private String coverImage;
    private RecipeStatus status;
    private String authorUsername;
    private String authorFullName;
    private String authorRegion;
    private String createdAt; // ISO format
    private List<IngredientResponse> ingredients;
    private List<StepResponse> steps;

    public RecipeResponse(Recipe recipe) {
        this.id = recipe.getId();
        this.name = recipe.getName();
        this.averageRating = recipe.getAverageRating();
        this.ratingCount = recipe.getRatingCount();
        this.servings = recipe.getServings();
        this.time = recipe.getPreparationTime();
        this.mealType = recipe.getMealType();
        this.dishType = recipe.getDishType();
        this.dietType = recipe.getDietType();
        this.origin = recipe.getOrigin();
        this.story = recipe.getStory();
        this.coverImage = recipe.getCoverImage();
        this.status = recipe.getStatus();
        this.authorUsername = recipe.getAuthor().getUsername();
        this.authorFullName = recipe.getAuthor().getFullName();
        this.authorRegion = recipe.getAuthorRegion();
        this.createdAt = recipe.getCreatedAt() != null ? recipe.getCreatedAt().toInstant().toString() : null;
        // svaki entitet iz liste pretvaramo u njegov DTO
        this.ingredients = recipe.getIngredients().stream().map(IngredientResponse::new).toList();
        this.steps = recipe.getSteps().stream().map(StepResponse::new).toList();
    }

    // jedan sastojak u odgovoru
    @Getter
    @NoArgsConstructor
    public static class IngredientResponse {
        private Long id;
        private String ingredient;
        private Double amount;
        private String unit;

        public IngredientResponse(RecipeIngredient entity) {
            this.id = entity.getId();
            this.ingredient = entity.getIngredient();
            this.amount = entity.getAmount();
            this.unit = entity.getUnit();
        }
    }

    // jedan korak u odgovoru
    @Getter
    @NoArgsConstructor
    public static class StepResponse {
        private Long id;
        private Integer stepOrder;
        private String title;
        private String description;

        public StepResponse(RecipeStep entity) {
            this.id = entity.getId();
            this.stepOrder = entity.getStepOrder();
            this.title = entity.getTitle();
            this.description = entity.getDescription();
        }
    }
}