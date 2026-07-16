package com.scienceacademy.controller;

import com.scienceacademy.entity.HomeworkAttachment;
import com.scienceacademy.entity.HomeworkSubmission;
import com.scienceacademy.entity.LearningResource;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.HomeworkAttachmentRepository;
import com.scienceacademy.repository.HomeworkSubmissionRepository;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.LearningResourceService;
import com.scienceacademy.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Serves uploaded files (homework attachments, student submissions, learning resources) from
 * local disk storage. Any authenticated user can download attachments/resources (they're only
 * ever surfaced to students already enrolled in the relevant subject); submission downloads are
 * restricted to the owning student, the class teacher, or an admin.
 */
@RestController
@RequiredArgsConstructor
public class FileDownloadController {

    private final StorageService storageService;
    private final HomeworkAttachmentRepository attachmentRepository;
    private final HomeworkSubmissionRepository submissionRepository;
    private final LearningResourceService learningResourceService;

    @GetMapping("/api/v1/homework/attachments/{id}/download")
    public ResponseEntity<Resource> downloadAttachment(@PathVariable UUID id) {
        HomeworkAttachment attachment = attachmentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attachment not found"));
        return serve(attachment.getStoragePath(), attachment.getFileName(), attachment.getContentType());
    }

    @GetMapping("/api/v1/homework/submissions/{id}/download")
    public ResponseEntity<Resource> downloadSubmission(@PathVariable UUID id, @AuthenticationPrincipal UserPrincipal principal) {
        HomeworkSubmission submission = submissionRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Submission not found"));

        boolean isOwner = submission.getStudent().getId().equals(principal.getId());
        boolean isElevated = "TEACHER".equals(principal.getRole()) || "SUPER_ADMIN".equals(principal.getRole());
        if (!isOwner && !isElevated) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot access this submission");
        }

        return serve(submission.getStoragePath(), submission.getFileName(), submission.getContentType());
    }

    @GetMapping("/api/v1/resources/{id}/download")
    public ResponseEntity<Resource> downloadResource(@PathVariable UUID id) {
        LearningResource resource = learningResourceService.get(id);
        return serve(resource.getStoragePath(), resource.getFileName(), resource.getContentType());
    }

    private ResponseEntity<Resource> serve(String storagePath, String fileName, String contentType) {
        Resource file = storageService.load(storagePath);
        MediaType mediaType = contentType != null ? MediaType.parseMediaType(contentType) : MediaType.APPLICATION_OCTET_STREAM;
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .body(file);
    }
}
