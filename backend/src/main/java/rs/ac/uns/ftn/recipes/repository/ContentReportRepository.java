package rs.ac.uns.ftn.recipes.repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import rs.ac.uns.ftn.recipes.model.ContentReport;

public interface ContentReportRepository
    extends JpaRepository<ContentReport, Long>
{
    List<ContentReport> findAllByReporterIdOrderBySubmittedAtDesc(
        Long reporterId
    );
    List<ContentReport> findAllByOrderBySubmittedAtDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<ContentReport> findForDecisionById(Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<ContentReport> findByIdAndReporterId(Long id, Long reporterId);
}
