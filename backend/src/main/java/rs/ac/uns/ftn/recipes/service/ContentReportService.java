package rs.ac.uns.ftn.recipes.service;

import java.util.List;
import rs.ac.uns.ftn.recipes.dto.ContentReportDecisionRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportDetails;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.model.User;

public interface ContentReportService {
    ContentReportResponse create(ContentReportRequest request, User reporter);
    List<ContentReportResponse> findMine(User reporter);
    ContentReportResponse withdraw(Long reportId, User reporter);
    List<ContentReportResponse> findAllForModeration();
    ContentReportDetails getForModeration(Long reportId);
    ContentReportResponse decide(
        Long reportId,
        ContentReportDecisionRequest request
    );
}
