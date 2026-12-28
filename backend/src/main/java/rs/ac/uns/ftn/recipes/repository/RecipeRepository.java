package rs.ac.uns.ftn.recipes.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Limit;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;

import java.util.List;
import java.util.Optional;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Recipe> findForRemovalById(Long id);

    // prikaz recepata na SVOM profilu
    List<Recipe> findAllByAuthorIdOrderByCreatedAtDesc(Long authorId);

    // objavljeni recepti na tudjem profilu
    List<Recipe> findAllByAuthorIdAndStatusOrderByCreatedAtDesc(Long authorId, RecipeStatus status);

    @Query("""
            select r from Recipe r
            where r.status = :status and r.averageRating is not null and r.ratingCount > 0
            order by r.averageRating desc, r.ratingCount desc, r.id desc
            """)
    List<Recipe> findPopular(RecipeStatus status, Limit limit);

    List<Recipe> findTop6ByStatusOrderByCreatedAtDesc(RecipeStatus status);
}
