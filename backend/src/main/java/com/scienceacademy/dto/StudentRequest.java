package com.scienceacademy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record StudentRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        String username,
        String phoneNumber,
        LocalDate dateOfBirth,
        String gender,
        String address,
        String stream,
        UUID classroomId,
        LocalDate admissionDate,
        List<UUID> subjectIds
) {
}
