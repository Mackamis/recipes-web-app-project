package rs.ac.uns.ftn.recipes.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import rs.ac.uns.ftn.recipes.dto.RecipeRequest;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.RecipeService;
import java.util.List;

// svi endpointi zahtevaju JWT token (header Authorization: Bearer <token>)
@RestController
@RequestMapping(value = "/api/recipes", produces = MediaType.APPLICATION_JSON_VALUE)
public class RecipeController {

    @Autowired
    private RecipeService recipeService;

    // POST /api/recipes, 201 Created
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RecipeResponse> createRecipe(@Valid @RequestBody RecipeRequest request, Authentication authentication) {
        RecipeResponse created = recipeService.create(request, currentUser(authentication));
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // GET /api/recipes/mine, svi moji recepti, ukljucujuci draftove
    @GetMapping("/mine")
    public ResponseEntity<List<RecipeResponse>> getMyRecipes(Authentication authentication) {
        return ResponseEntity.ok(recipeService.findMine(currentUser(authentication)));
    }

    // GET /api/recipes/author/{username}, objavljeni recepti nekog korisnika (za tudji profil)
    @GetMapping("/author/{username}")
    public ResponseEntity<List<RecipeResponse>> getRecipesByAuthor(@PathVariable String username) {
        return ResponseEntity.ok(recipeService.findPublishedByAuthor(username));
    }

    // GET /api/recipes/latest, najnoviji objavljeni recepti za pocetnu stranicu
    @GetMapping("/latest")
    public ResponseEntity<List<RecipeResponse>> getLatestRecipes() {
        return ResponseEntity.ok(recipeService.findLatestPublished());
    }

    @GetMapping("/popular")
    public ResponseEntity<List<RecipeResponse>> getPopularRecipes() {
        return ResponseEntity.ok(recipeService.findPopularPublished());
    }

    // GET /api/recipes/{id}, jedan recept
    @GetMapping("/{id}")
    public ResponseEntity<RecipeResponse> getRecipe(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(recipeService.findById(id, currentUser(authentication)));
    }

    // PUT /api/recipes/{id}, izmena celog recepta, samo za autora
    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RecipeResponse> updateRecipe(@PathVariable Long id, @Valid @RequestBody RecipeRequest request, Authentication authentication) {
        return ResponseEntity.ok(recipeService.update(id, request, currentUser(authentication)));
    }

    // DELETE /api/recipes/{id}, 204 No Content, samo za autora
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecipe(@PathVariable Long id, Authentication authentication) {
        recipeService.delete(id, currentUser(authentication));
        return ResponseEntity.noContent().build();
    }

    private User currentUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof User user) {
            return user;
        }
        return null;
    }
}