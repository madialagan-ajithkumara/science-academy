package com.scienceacademy.controller;

import com.scienceacademy.dto.RevenueReportResponse;
import com.scienceacademy.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Home for cross-cutting admin reports; more will be added in Phase 6 (analytics). */
@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class ReportController {

    private final PaymentService paymentService;

    @GetMapping("/revenue")
    public RevenueReportResponse revenue() {
        return paymentService.getRevenueReport();
    }
}
