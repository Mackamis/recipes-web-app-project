package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.RecipeRequest;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.model.User;

public interface RecipeService {
    // kreira i cuva novi recept ciji je autor prijavljeni korisnik
    RecipeResponse create(RecipeRequest request, User currentUser);
    // vraca jedan recept po id-ju
    RecipeResponse findById(Long id);
}