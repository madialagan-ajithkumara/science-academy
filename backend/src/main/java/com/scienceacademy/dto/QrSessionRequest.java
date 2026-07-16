package com.scienceacademy.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record QrSessionRequest(
        @NotNull UUID classroomId,
        @NotNull UUID subjectId,
        @NotNull LocalDate sessionDate
) {
}
