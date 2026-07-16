package com.scienceacademy.dto;

import com.scienceacademy.entity.FeeCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record FeeStructureRequest(
        @NotNull FeeCategory category,
        @NotBlank String name,
        @NotNull @PositiveOrZero BigDecimal amount,
        boolean recurring
) {
}
