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

@RestController
@RequestMapping(value = "/api/recipes", produces = MediaType.APPLICATION_JSON_VALUE)
public class RecipeController {

    @Autowired
    private RecipeService recipeService;

    // POST /api/recipes
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<RecipeResponse> createRecipe(@Valid @RequestBody RecipeRequest request, Authentication authentication) {
        // prijavljeni korisnik je autor recepta
        User currentUser = (User) authentication.getPrincipal();
        RecipeResponse created = recipeService.create(request, currentUser);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // GET /api/recipes/{id}
    @GetMapping("/{id}")
    public ResponseEntity<RecipeResponse> getRecipe(@PathVariable Long id) {
        return ResponseEntity.ok(recipeService.findById(id));
    }
}