package com.scienceacademy.dto;

import com.scienceacademy.entity.Invoice;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record InvoiceResponse(
        UUID id,
        UUID studentId,
        String studentName,
        String studentCode,
        String description,
        String category,
        BigDecimal amount,
        BigDecimal paidAmount,
        BigDecimal balance,
        LocalDate dueDate,
        String status,
        boolean overdue
) {
    public static InvoiceResponse from(Invoice invoice) {
        return new InvoiceResponse(
                invoice.getId(),
                invoice.getStudent().getId(),
                invoice.getStudent().getUser().getFullName(),
                invoice.getStudent().getStudentCode(),
                invoice.getDescription(),
                invoice.getFeeStructure() != null ? invoice.getFeeStructure().getCategory().name() : null,
                invoice.getAmount(),
                invoice.getPaidAmount(),
                invoice.getBalance(),
                invoice.getDueDate(),
                invoice.getStatus().name(),
                invoice.isOverdue()
        );
    }
}
