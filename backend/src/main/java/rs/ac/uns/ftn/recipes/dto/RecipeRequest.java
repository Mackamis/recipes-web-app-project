package rs.ac.uns.ftn.recipes.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;

import java.util.ArrayList;
import java.util.List;
// dto koji stize sa fronta pri kreiranju recepta
// autor se NE cita iz tela zahteva, nego iz JWT tokena
@JsonIgnoreProperties(ignoreUnknown = true)
@Getter
@Setter
@NoArgsConstructor
public class RecipeRequest {

    @NotBlank(message = "Recipe name is required.")
    @Size(max = 100, message = "Recipe name can have at most 100 characters.")
    private String name;

    @NotNull(message = "Number of servings is required.")
    @Min(value = 1, message = "Recipe must be for at least 1 person.")
    @Max(value = 100, message = "Recipe can be for at most 100 people.")
    private Integer servings;

    @NotNull(message = "Preparation time is required.")
    @Min(value = 1, message = "Preparation time must be at least 1 minute.")
    private Integer time;

    @NotBlank(message = "Meal type is required.")
    @Size(max = 50, message = "Meal type is too long.")
    private String mealType;

    @NotBlank(message = "Dish type is required.")
    @Size(max = 50, message = "Dish type is too long.")
    private String dishType;

    @NotBlank(message = "Diet type is required.")
    @Size(max = 50, message = "Diet type is too long.")
    private String dietType;

    @NotEmpty(message = "Recipe must have at least one ingredient.")
    @Valid
    private List<IngredientRequest> ingredients = new ArrayList<>();

    @NotEmpty(message = "Recipe must have at least one preparation step.")
    @Valid
    private List<StepRequest> steps = new ArrayList<>();

    @Size(max = 200, message = "Origin can have at most 200 characters.")
    private String origin;

    @Size(max = 5000, message = "Story can have at most 5000 characters.")
    private String story;

    private String coverImage;

    @NotNull(message = "Recipe status is required.")
    private RecipeStatus status;

    @JsonIgnoreProperties(ignoreUnknown = true)
    @Getter
    @Setter
    @NoArgsConstructor
    public static class IngredientRequest {

        @NotBlank(message = "Ingredient is required.")
        @Size(max = 100, message = "Ingredient name is too long.")
        private String ingredient;

        @Positive(message = "Ingredient amount must be greater than 0.")
        private Double amount;

        @Size(max = 20, message = "Unit is too long.")
        private String unit;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @Getter
    @Setter
    @NoArgsConstructor
    public static class StepRequest {

        @Size(max = 100, message = "Step title can have at most 100 characters.")
        private String title;

        @NotBlank(message = "Step description is required.")
        @Size(max = 2000, message = "Step description can have at most 2000 characters.")
        private String description;
    }
}