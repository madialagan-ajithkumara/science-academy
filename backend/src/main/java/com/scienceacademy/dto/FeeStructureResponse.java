package com.scienceacademy.dto;

import com.scienceacademy.entity.FeeStructure;

import java.math.BigDecimal;
import java.util.UUID;

public record FeeStructureResponse(UUID id, String category, String name, BigDecimal amount, boolean recurring) {
    public static FeeStructureResponse from(FeeStructure f) {
        return new FeeStructureResponse(f.getId(), f.getCategory().name(), f.getName(), f.getAmount(), f.isRecurring());
    }
}
