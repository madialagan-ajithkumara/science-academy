package com.scienceacademy.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record SubmitQuizRequest(@NotEmpty List<AnswerEntry> answers) {
    public record AnswerEntry(@NotNull UUID questionId, Integer selectedOptionIndex) {
    }
}
