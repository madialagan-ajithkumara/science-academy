package com.scienceacademy.dto;

import com.scienceacademy.entity.Homework;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record HomeworkResponse(
        UUID id,
        String title,
        String description,
        LocalDate dueDate,
        UUID subjectId,
        String subjectName,
        UUID classroomId,
        String classroomName,
        List<AttachmentResponse> attachments,
        SubmissionResponse mySubmission
) {
    public static HomeworkResponse from(Homework hw) {
        return from(hw, null);
    }

    public static HomeworkResponse from(Homework hw, SubmissionResponse mySubmission) {
        return new HomeworkResponse(
                hw.getId(),
                hw.getTitle(),
                hw.getDescription(),
                hw.getDueDate(),
                hw.getSubject().getId(),
                hw.getSubject().getName(),
                hw.getClassroom().getId(),
                hw.getClassroom().getName(),
                hw.getAttachments().stream().map(AttachmentResponse::from).toList(),
                mySubmission
        );
    }
}
