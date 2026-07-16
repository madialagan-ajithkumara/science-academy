package com.scienceacademy.dto;

import com.scienceacademy.entity.HomeworkSubmission;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record SubmissionResponse(
        UUID id,
        UUID studentId,
        String studentName,
        String fileName,
        Instant submittedAt,
        String status,
        BigDecimal grade,
        String feedback
) {
    public static SubmissionResponse from(HomeworkSubmission s) {
        return new SubmissionResponse(
                s.getId(),
                s.getStudent().getId(),
                s.getStudent().getUser().getFullName(),
                s.getFileName(),
                s.getSubmittedAt(),
                s.getStatus().name(),
                s.getGrade(),
                s.getFeedback()
        );
    }
}
