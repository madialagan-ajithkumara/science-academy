package com.scienceacademy.controller;

import com.scienceacademy.dto.CreateInvoiceRequest;
import com.scienceacademy.dto.InvoiceResponse;
import com.scienceacademy.dto.PaymentResponse;
import com.scienceacademy.dto.RecordPaymentRequest;
import com.scienceacademy.entity.ParentProfile;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.ParentProfileRepository;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.InvoiceService;
import com.scienceacademy.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final PaymentService paymentService;
    private final ParentProfileRepository parentProfileRepository;

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<InvoiceResponse> list() {
        return invoiceService.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<InvoiceResponse>> create(@Valid @RequestBody CreateInvoiceRequest request) {
        return ResponseEntity.ok(invoiceService.createForStudents(request));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> cancel(@PathVariable UUID id) {
        invoiceService.cancel(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/payments")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<InvoiceResponse> recordPayment(
            @PathVariable UUID id,
            @Valid @RequestBody RecordPaymentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(paymentService.recordPayment(id, request, principal.getId()));
    }

    @GetMapping("/{id}/payments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','STUDENT','PARENT')")
    public List<PaymentResponse> paymentsForInvoice(@PathVariable UUID id) {
        return paymentService.historyForInvoice(id);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<InvoiceResponse> myInvoices(@AuthenticationPrincipal UserPrincipal principal) {
        return invoiceService.findForStudent(principal.getId());
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PARENT')")
    public List<InvoiceResponse> forStudent(@PathVariable UUID studentId, @AuthenticationPrincipal UserPrincipal principal) {
        assertParentCanViewOrElevated(studentId, principal);
        return invoiceService.findForStudent(studentId);
    }

    private void assertParentCanViewOrElevated(UUID studentId, UserPrincipal principal) {
        if (!"PARENT".equals(principal.getRole())) {
            return;
        }
        ParentProfile parent = parentProfileRepository.findById(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parent profile not found"));
        boolean linked = parent.getChildren().stream().anyMatch(c -> c.getId().equals(studentId));
        if (!linked) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not linked to this student");
        }
    }
}
