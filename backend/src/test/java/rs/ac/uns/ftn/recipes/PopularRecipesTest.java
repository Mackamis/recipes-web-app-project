package rs.ac.uns.ftn.recipes;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.model.Recipe;
import rs.ac.uns.ftn.recipes.model.RecipeStatus;
import rs.ac.uns.ftn.recipes.repository.RecipeRepository;
import rs.ac.uns.ftn.recipes.service.RecipeService;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@Transactional
class PopularRecipesTest {
    @Autowired
    private RecipeRepository recipes;

    @Autowired
    private RecipeService service;

    @Test
    void ranksOnlyRatedPublishedRecipesByAverageThenCount() {
        List<Recipe> seeded = recipes.findAll();
        for (Recipe recipe : seeded) {
            recipe.setAverageRating(null);
            recipe.setRatingCount(0);
        }
        rate(seeded.get(0), 5.0, 30);
        seeded.get(0).setStatus(RecipeStatus.DRAFT);
        rate(seeded.get(1), 4.6, 12);
        rate(seeded.get(2), 4.6, 20);
        assertEquals(List.of(seeded.get(2).getId(), seeded.get(1).getId()),
                service.findPopularPublished().stream().map(RecipeResponse::getId).toList());

        rate(seeded.get(3), 4.9, 7);
        rate(seeded.get(4), 4.1, 50);
        List<RecipeResponse> popular = service.findPopularPublished();
        assertEquals(List.of(seeded.get(3).getId(), seeded.get(2).getId(), seeded.get(1).getId()),
                popular.stream().map(RecipeResponse::getId).toList());
        assertEquals(4.9, popular.get(0).getAverageRating());
        assertEquals(7, popular.get(0).getRatingCount());
    }

    private void rate(Recipe recipe, double average, int count) {
        recipe.setAverageRating(average);
        recipe.setRatingCount(count);
    }
}
