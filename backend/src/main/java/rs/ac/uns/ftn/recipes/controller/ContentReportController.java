package rs.ac.uns.ftn.recipes.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rs.ac.uns.ftn.recipes.dto.ContentReportDecisionRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportDetails;
import rs.ac.uns.ftn.recipes.dto.ContentReportRequest;
import rs.ac.uns.ftn.recipes.dto.ContentReportResponse;
import rs.ac.uns.ftn.recipes.model.User;
import rs.ac.uns.ftn.recipes.service.ContentReportService;

import java.util.List;

@RestController
@RequestMapping(value = "/api/reports", produces = MediaType.APPLICATION_JSON_VALUE)
public class ContentReportController {

    private final ContentReportService contentReportService;

    public ContentReportController(ContentReportService contentReportService) {
        this.contentReportService = contentReportService;
    }

    @GetMapping
    public List<ContentReportResponse> getMyReports(Authentication authentication) {
        return contentReportService.findMine((User) authentication.getPrincipal());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ContentReportResponse> createReport(
            @Valid @RequestBody ContentReportRequest request,
            Authentication authentication) {
        ContentReportResponse created = contentReportService.create(
                request,
                (User) authentication.getPrincipal()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/withdraw")
    public ContentReportResponse withdrawReport(
            @PathVariable Long id,
            Authentication authentication) {
        return contentReportService.withdraw(id, (User) authentication.getPrincipal());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public List<ContentReportResponse> getReportsForModeration() {
        return contentReportService.findAllForModeration();
    }

    @GetMapping("/admin/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ContentReportDetails getReportForModeration(@PathVariable Long id) {
        return contentReportService.getForModeration(id);
    }

    @PatchMapping(value = "/{id}/decision", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ContentReportResponse decideReport(
            @PathVariable Long id,
            @Valid @RequestBody ContentReportDecisionRequest request) {
        return contentReportService.decide(id, request);
    }
}
