package com.scienceacademy.dto;

import java.util.List;
import java.util.UUID;

/** Question shape shown to a student while attempting a quiz — no correct answer included. */
public record QuizAttemptQuestionResponse(UUID id, String questionText, List<String> options) {
}
