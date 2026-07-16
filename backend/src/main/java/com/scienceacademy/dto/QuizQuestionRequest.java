package com.scienceacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record QuizQuestionRequest(
        @NotBlank String questionText,
        @NotEmpty List<String> options,
        @NotNull Integer correctOptionIndex
) {
}
