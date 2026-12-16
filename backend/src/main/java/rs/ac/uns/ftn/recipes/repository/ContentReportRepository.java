package rs.ac.uns.ftn.recipes.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rs.ac.uns.ftn.recipes.model.ContentReport;

import java.util.List;
import java.util.Optional;

public interface ContentReportRepository extends JpaRepository<ContentReport, Long> {
    List<ContentReport> findAllByReporterIdOrderBySubmittedAtDesc(Long reporterId);
    List<ContentReport> findAllByOrderBySubmittedAtDesc();
    Optional<ContentReport> findByIdAndReporterId(Long id, Long reporterId);
}
