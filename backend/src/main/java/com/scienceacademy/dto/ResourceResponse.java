package com.scienceacademy.dto;

import com.scienceacademy.entity.LearningResource;

import java.time.Instant;
import java.util.UUID;

public record ResourceResponse(
        UUID id,
        String title,
        String type,
        UUID subjectId,
        String subjectName,
        String fileName,
        String contentType,
        Instant createdAt,
        boolean bookmarked
) {
    public static ResourceResponse from(LearningResource r) {
        return from(r, false);
    }

    public static ResourceResponse from(LearningResource r, boolean bookmarked) {
        return new ResourceResponse(
                r.getId(),
                r.getTitle(),
                r.getType().name(),
                r.getSubject().getId(),
                r.getSubject().getName(),
                r.getFileName(),
                r.getContentType(),
                r.getCreatedAt(),
                bookmarked
        );
    }
}
