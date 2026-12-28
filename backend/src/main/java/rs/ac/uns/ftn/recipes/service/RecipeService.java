package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.RecipeRequest;
import rs.ac.uns.ftn.recipes.dto.RecipeResponse;
import rs.ac.uns.ftn.recipes.model.User;
import java.util.List;

public interface RecipeService {
    // kreira i cuva novi recept ciji je autor prijavljeni korisnik
    RecipeResponse create(RecipeRequest request, User currentUser);

    // vraca jedan recept po id-ju (draft moze da vidi samo njegov autor)
    RecipeResponse findById(Long id, User currentUser);

    // vraca sve recepte prijavljenog korisnika, ukljucujuci i draftove
    List<RecipeResponse> findMine(User currentUser);

    // vraca samo objavljene recepte korisnika sa zadatim korisnickim imenom
    List<RecipeResponse> findPublishedByAuthor(String username);

    // menja postojeci recept, dozvoljeno samo autoru
    RecipeResponse update(Long id, RecipeRequest request, User currentUser);

    // trajno brise recept, dozvoljeno samo autoru
    void delete(Long id, User currentUser);

    List<RecipeResponse> findLatestPublished();

    List<RecipeResponse> findPopularPublished();
}