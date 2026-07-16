package com.scienceacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ClassroomRequest(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 50) String stream,
        @Positive Integer capacity
) {
}
