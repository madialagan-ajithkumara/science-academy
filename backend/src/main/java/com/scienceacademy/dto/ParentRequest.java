package com.scienceacademy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.util.List;
import java.util.UUID;

public record ParentRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        String username,
        String phoneNumber,
        List<UUID> studentIds
) {
}
