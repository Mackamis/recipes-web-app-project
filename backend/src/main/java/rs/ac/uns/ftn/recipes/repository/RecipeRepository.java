package rs.ac.uns.ftn.recipes.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rs.ac.uns.ftn.recipes.model.Recipe;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {
}