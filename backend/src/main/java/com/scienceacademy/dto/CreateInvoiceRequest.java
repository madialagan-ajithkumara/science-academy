package com.scienceacademy.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Creates one invoice per student for the given fee structure (or a free-text charge if
 * feeStructureId is null). Supports assigning to multiple students at once (e.g. a whole
 * classroom) in a single call.
 */
public record CreateInvoiceRequest(
        @NotEmpty List<UUID> studentIds,
        UUID feeStructureId,
        String description,
        BigDecimal amountOverride,
        @NotNull LocalDate dueDate
) {
}
