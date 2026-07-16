package com.scienceacademy.controller;

import com.scienceacademy.dto.ResourceResponse;
import com.scienceacademy.entity.ResourceType;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.LearningResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final LearningResourceService resourceService;

    @PostMapping(consumes = "multipart/form-data")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<ResourceResponse> upload(
            @RequestParam UUID subjectId,
            @RequestParam String title,
            @RequestParam ResourceType type,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(resourceService.upload(principal.getId(), subjectId, title, type, file));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN')")
    public List<ResourceResponse> listAll() {
        return resourceService.findAllForAdminOrTeacher();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<ResourceResponse> listForStudent(@AuthenticationPrincipal UserPrincipal principal) {
        return resourceService.findForStudent(principal.getId());
    }

    @PostMapping("/{id}/bookmark")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> toggleBookmark(@PathVariable UUID id, @AuthenticationPrincipal UserPrincipal principal) {
        resourceService.toggleBookmark(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        resourceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
