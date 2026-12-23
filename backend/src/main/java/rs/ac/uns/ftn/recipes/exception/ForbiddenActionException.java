package rs.ac.uns.ftn.recipes.exception;

// izuzetak koji bacamo kada je korisnik prijavljen, ali nema pravo na trazenu akciju
// GlobalExceptionHandler ga pretvara u odgovor 403 Forbidden
public class ForbiddenActionException extends RuntimeException {

    public ForbiddenActionException(String message) {
        super(message);
    }
}