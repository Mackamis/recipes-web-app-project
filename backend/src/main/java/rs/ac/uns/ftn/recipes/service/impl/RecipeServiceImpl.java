package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.RecipeRequest;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeIngredient;
import rs.ac.uns.ftn.recipes.model.RecipeStep;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.RecipeRepository;
import rs.ac.uns.ftn.recipes.repository.UserRepository;
import rs.ac.uns.ftn.recipes.service.RecipeService;

@Service
public class RecipeServiceImpl implements RecipeService {

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public RecipeResponse create(RecipeRequest req, User currentUser) {
        User author = userRepository.findById(currentUser.getId()).orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Recipe recipe = new Recipe();
        recipe.setName(req.getName().trim());
        recipe.setServings(req.getServings());
        recipe.setPreparationTime(req.getTime());
        recipe.setMealType(req.getMealType().trim());
        recipe.setDishType(req.getDishType().trim());
        recipe.setDietType(req.getDietType().trim());
        recipe.setOrigin(trimOrNull(req.getOrigin()));
        recipe.setStory(trimOrNull(req.getStory()));
        recipe.setCoverImage(req.getCoverImage());
        recipe.setStatus(req.getStatus());
        recipe.setAuthor(author);
        recipe.setAuthorRegion(author.getRegion());

        for (RecipeRequest.IngredientRequest ingReq : req.getIngredients()) {
            RecipeIngredient ingredient = new RecipeIngredient();
            ingredient.setIngredient(ingReq.getIngredient().trim());
            ingredient.setAmount(ingReq.getAmount()); // moze biti null
            ingredient.setUnit(trimOrNull(ingReq.getUnit()));
            recipe.addIngredient(ingredient);
        }

        int order = 1;
        for (RecipeRequest.StepRequest stepReq : req.getSteps()) {
            RecipeStep step = new RecipeStep();
            step.setStepOrder(order++);
            step.setTitle(trimOrNull(stepReq.getTitle()));
            step.setDescription(stepReq.getDescription().trim());
            recipe.addStep(step);
        }

        // zbog cascade = ALL, cuvanjem recepta se cuvaju i svi sastojci i koraci
        Recipe saved = recipeRepository.save(recipe);
        return new RecipeResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeResponse findById(Long id) {
        Recipe recipe = recipeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Recipe not found."));
        return new RecipeResponse(recipe);
    }

    // pomocna metoda: prazan string ("" ili "   ") cuvam kao null
    private String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}