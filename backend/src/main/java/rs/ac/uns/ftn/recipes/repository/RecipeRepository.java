package rs.ac.uns.ftn.recipes.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;

import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    // prikaz recepata na SVOM profilu
    List<Recipe> findAllByAuthorIdOrderByCreatedAtDesc(Long authorId);

    // objavljeni recepti na tudjem profilu
    List<Recipe> findAllByAuthorIdAndStatusOrderByCreatedAtDesc(Long authorId, RecipeStatus status);
}