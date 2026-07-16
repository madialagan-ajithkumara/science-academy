package com.scienceacademy.dto;

import jakarta.validation.constraints.NotBlank;

public record QrCheckInRequest(@NotBlank String token) {
}
