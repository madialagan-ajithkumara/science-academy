package com.scienceacademy.service;

import com.scienceacademy.dto.InvoiceResponse;
import com.scienceacademy.dto.RecordPaymentRequest;
import com.scienceacademy.dto.RevenueReportResponse;
import com.scienceacademy.entity.Invoice;
import com.scienceacademy.entity.InvoiceStatus;
import com.scienceacademy.entity.Payment;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.InvoiceRepository;
import com.scienceacademy.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;

    @Transactional
    public InvoiceResponse recordPayment(UUID invoiceId, RecordPaymentRequest request, UUID recordedBy) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invoice not found"));

        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "Cannot record a payment against a cancelled invoice");
        }

        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(request.amount());
        payment.setMethod(request.method());
        payment.setReference(request.reference());
        payment.setRecordedBy(recordedBy);
        paymentRepository.save(payment);

        invoice.getPayments().add(payment);
        if (invoice.getPaidAmount().compareTo(invoice.getAmount()) >= 0) {
            invoice.setStatus(InvoiceStatus.PAID);
        }
        invoiceRepository.save(invoice);

        return InvoiceResponse.from(invoice);
    }

    @Transactional(readOnly = true)
    public List<com.scienceacademy.dto.PaymentResponse> historyForInvoice(UUID invoiceId) {
        return paymentRepository.findByInvoice_IdOrderByPaidAtDesc(invoiceId).stream()
                .map(com.scienceacademy.dto.PaymentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public RevenueReportResponse getRevenueReport() {
        LocalDate now = LocalDate.now();
        Instant monthStart = now.withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant monthEnd = now.withDayOfMonth(now.lengthOfMonth()).plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();

        BigDecimal monthlyRevenue = paymentRepository.findByPaidAtBetween(monthStart, monthEnd).stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Invoice> all = invoiceRepository.findAll();
        BigDecimal outstanding = all.stream()
                .filter(i -> i.getStatus() == InvoiceStatus.PENDING)
                .map(Invoice::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pending = all.stream().filter(i -> i.getStatus() == InvoiceStatus.PENDING && !i.isOverdue()).count();
        long overdue = all.stream().filter(Invoice::isOverdue).count();
        long paid = all.stream().filter(i -> i.getStatus() == InvoiceStatus.PAID).count();

        return new RevenueReportResponse(monthlyRevenue, outstanding, pending, overdue, paid);
    }
}
