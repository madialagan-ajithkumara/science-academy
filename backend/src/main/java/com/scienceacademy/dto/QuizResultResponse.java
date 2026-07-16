package com.scienceacademy.dto;

import java.util.List;
import java.util.UUID;

public record QuizResultResponse(
        UUID attemptId,
        int score,
        int totalQuestions,
        List<AnswerResult> answers
) {
    public record AnswerResult(
            UUID questionId,
            String questionText,
            List<String> options,
            Integer selectedOptionIndex,
            int correctOptionIndex,
            boolean correct
    ) {
    }
}
