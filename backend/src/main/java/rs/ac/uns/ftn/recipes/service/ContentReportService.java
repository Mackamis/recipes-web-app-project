package rs.ac.uns.ftn.recipes.service;

import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.model.ContentReportStatus;
import rs.ac.uns.ftn.recipes.model.User;

import java.util.List;

public interface ContentReportService {
    ContentReportResponse create(ContentReportRequest request, User reporter);
    List<ContentReportResponse> findMine(User reporter);
    ContentReportResponse withdraw(Long reportId, User reporter);
    List<ContentReportResponse> findAllForModeration();
    ContentReportResponse decide(Long reportId, ContentReportStatus status);
}
