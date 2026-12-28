package rs.ac.uns.ftn.recipes.service.impl;

import org.springframework.data.domain.Limit;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.RecipeRequest;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.exception.ForbiddenActionException;
import rs.ac.uns.ftn.recipes.exception.ResourceNotFoundException;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeIngredient;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;
import rs.ac.uns.ftn.recipes.model.RecipeStep;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.repository.RecipeRepository;
import rs.ac.uns.ftn.recipes.repository.UserRepository;
import rs.ac.uns.ftn.recipes.service.RecipeService;
import java.util.List;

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
        // autor i region se postavljaju samo ovde, a ne u applyRequest(), jer se pri izmeni recepta autor nikada ne menja
        recipe.setAuthor(author);
        recipe.setAuthorRegion(author.getRegion());
        applyRequest(recipe, req);

        // zbog cascade = ALL, cuvanjem recepta se cuvaju i svi sastojci i koraci
        Recipe saved = recipeRepository.save(recipe);
        return new RecipeResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public RecipeResponse findById(Long id, User currentUser) {
        Recipe recipe = getRecipeOrThrow(id);

        // tudji draft se ponasa kao da ne postoji (404 umesto 403),
        // da ne bismo otkrili da recept sa tim id-jem uopste postoji
        if (recipe.getStatus() == RecipeStatus.DRAFT && !isAuthor(recipe, currentUser)) {
            throw new ResourceNotFoundException("Recipe not found.");
        }
        return new RecipeResponse(recipe);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeResponse> findMine(User currentUser) {
        return recipeRepository.findAllByAuthorIdOrderByCreatedAtDesc(currentUser.getId()).stream().map(RecipeResponse::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeResponse> findPublishedByAuthor(String username) {
        User author = userRepository.findByUsername(username).orElseThrow(() -> new ResourceNotFoundException("User not found."));

        return recipeRepository.findAllByAuthorIdAndStatusOrderByCreatedAtDesc(author.getId(), RecipeStatus.PUBLISHED)
                .stream().map(RecipeResponse::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeResponse> findPopularPublished() {
        return recipeRepository.findPopular(RecipeStatus.PUBLISHED, Limit.of(3))
                .stream().map(RecipeResponse::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecipeResponse> findLatestPublished() {
        return recipeRepository.findTop6ByStatusOrderByCreatedAtDesc(RecipeStatus.PUBLISHED)
                .stream().map(RecipeResponse::new).toList();
    }

    @Override
    @Transactional
    public RecipeResponse update(Long id, RecipeRequest req, User currentUser) {
        Recipe recipe = getOwnRecipeOrThrow(id, currentUser, "You can only edit your own recipes.");

        // status pamtimo pre izmene, da bismo znali da li se draft upravo objavljuje
        boolean wasDraft = recipe.getStatus() == RecipeStatus.DRAFT;
        applyRequest(recipe, req);

        // vec objavljen recept zadrzava stari region i kada autor promeni region na profilu,
        // a draft pri objavljivanju dobija trenutni region autora
        if (wasDraft && recipe.getStatus() == RecipeStatus.PUBLISHED) {
            recipe.setAuthorRegion(recipe.getAuthor().getRegion());
        }

        recipeRepository.flush();
        return new RecipeResponse(recipe);
    }

    @Override
    @Transactional
    public void delete(Long id, User currentUser) {
        Recipe recipe = getOwnRecipeOrThrow(id, currentUser, "You can only delete your own recipes.");
        recipeRepository.delete(recipe);
    }

    // vraca recept iz baze ili baca izuzetak koji postaje 404
    private Recipe getRecipeOrThrow(Long id) {
        return recipeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Recipe not found."));
    }

    // vraca recept samo ako je prijavljeni korisnik njegov autor
    private Recipe getOwnRecipeOrThrow(Long id, User currentUser, String forbiddenMessage) {
        Recipe recipe = getRecipeOrThrow(id);
        if (isAuthor(recipe, currentUser)) {
            return recipe;
        }
        if (recipe.getStatus() == RecipeStatus.DRAFT) {
            throw new ResourceNotFoundException("Recipe not found.");
        }
        throw new ForbiddenActionException(forbiddenMessage);
    }

    private boolean isAuthor(Recipe recipe, User user) {
        return user != null && recipe.getAuthor().getId().equals(user.getId());
    }

    // prepisuje podatke iz zahteva u entitet, koriste je i create() i update()
    private void applyRequest(Recipe recipe, RecipeRequest req) {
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

        recipe.getIngredients().clear();
        for (RecipeRequest.IngredientRequest ingReq : req.getIngredients()) {
            RecipeIngredient ingredient = new RecipeIngredient();
            ingredient.setIngredient(ingReq.getIngredient().trim());
            ingredient.setAmount(ingReq.getAmount()); // moze biti null ("po ukusu")
            ingredient.setUnit(trimOrNull(ingReq.getUnit()));
            recipe.addIngredient(ingredient); // postavlja i vezu ka receptu
        }

        recipe.getSteps().clear();
        int order = 1;
        for (RecipeRequest.StepRequest stepReq : req.getSteps()) {
            RecipeStep step = new RecipeStep();
            step.setStepOrder(order++);
            step.setTitle(trimOrNull(stepReq.getTitle()));
            step.setDescription(stepReq.getDescription().trim());
            recipe.addStep(step);
        }
    }

    private String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}