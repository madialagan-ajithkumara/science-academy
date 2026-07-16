package com.scienceacademy.dto;

import com.scienceacademy.entity.Quiz;

import java.util.UUID;

public record QuizSummaryResponse(
        UUID id,
        String title,
        UUID subjectId,
        String subjectName,
        Integer timeLimitMinutes,
        int questionCount,
        boolean attempted,
        Integer score
) {
    public static QuizSummaryResponse from(Quiz quiz, boolean attempted, Integer score) {
        return new QuizSummaryResponse(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getSubject().getId(),
                quiz.getSubject().getName(),
                quiz.getTimeLimitMinutes(),
                quiz.getQuestions().size(),
                attempted,
                score
        );
    }
}
