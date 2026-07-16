package com.scienceacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateHomeworkRequest(
        @NotNull UUID subjectId,
        @NotNull UUID classroomId,
        @NotBlank String title,
        String description,
        @NotNull LocalDate dueDate
) {
}
