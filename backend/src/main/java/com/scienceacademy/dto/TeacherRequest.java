package com.scienceacademy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;
import java.util.List;

public record TeacherRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        String username,
        String phoneNumber,
        String nicNumber,
        LocalDate hireDate,
        String bio,
        List<java.util.UUID> subjectIds,
        List<java.util.UUID> classroomIds
) {
}
