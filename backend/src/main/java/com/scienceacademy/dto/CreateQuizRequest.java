package com.scienceacademy.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record CreateQuizRequest(
        @NotNull UUID subjectId,
        @NotNull UUID classroomId,
        @NotBlank String title,
        Integer timeLimitMinutes,
        @NotEmpty @Valid List<QuizQuestionRequest> questions
) {
}
