package com.scienceacademy.controller;

import com.scienceacademy.dto.*;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.HomeworkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/homework")
@RequiredArgsConstructor
public class HomeworkController {

    private final HomeworkService homeworkService;

    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<HomeworkResponse> create(
            @Valid @RequestBody CreateHomeworkRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(homeworkService.create(principal.getId(), request));
    }

    @PostMapping(value = "/{id}/attachments", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<AttachmentResponse> addAttachment(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(homeworkService.addAttachment(id, file));
    }

    @GetMapping("/teacher")
    @PreAuthorize("hasRole('TEACHER')")
    public List<HomeworkResponse> forTeacher(@AuthenticationPrincipal UserPrincipal principal) {
        return homeworkService.findForTeacher(principal.getId());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<HomeworkResponse> forStudent(@AuthenticationPrincipal UserPrincipal principal) {
        return homeworkService.findForStudent(principal.getId());
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN')")
    public List<SubmissionResponse> submissions(@PathVariable UUID id) {
        return homeworkService.submissionsFor(id);
    }

    @PostMapping(value = "/{id}/submit", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<SubmissionResponse> submit(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(homeworkService.submit(id, principal.getId(), file));
    }

    @PostMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<SubmissionResponse> grade(
            @PathVariable UUID submissionId,
            @Valid @RequestBody GradeSubmissionRequest request) {
        return ResponseEntity.ok(homeworkService.grade(submissionId, request));
    }
}
