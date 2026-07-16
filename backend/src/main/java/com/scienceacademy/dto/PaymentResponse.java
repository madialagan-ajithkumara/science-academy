package com.scienceacademy.dto;

import com.scienceacademy.entity.Payment;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PaymentResponse(
        UUID id,
        UUID invoiceId,
        BigDecimal amount,
        String method,
        String reference,
        Instant paidAt
) {
    public static PaymentResponse from(Payment p) {
        return new PaymentResponse(p.getId(), p.getInvoice().getId(), p.getAmount(), p.getMethod().name(), p.getReference(), p.getPaidAt());
    }
}
