package com.scienceacademy.dto;

import java.util.List;
import java.util.UUID;

public record QuizDetailResponse(UUID id, String title, Integer timeLimitMinutes, List<QuizAttemptQuestionResponse> questions) {
}
