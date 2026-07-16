package com.scienceacademy.dto;

import java.math.BigDecimal;

public record RevenueReportResponse(
        BigDecimal monthlyRevenue,
        BigDecimal outstandingTotal,
        long pendingInvoiceCount,
        long overdueInvoiceCount,
        long paidInvoiceCount
) {
}
