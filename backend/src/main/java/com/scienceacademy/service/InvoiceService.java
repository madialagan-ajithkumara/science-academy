package com.scienceacademy.service;

import com.scienceacademy.dto.CreateInvoiceRequest;
import com.scienceacademy.dto.InvoiceResponse;
import com.scienceacademy.entity.FeeStructure;
import com.scienceacademy.entity.Invoice;
import com.scienceacademy.entity.InvoiceStatus;
import com.scienceacademy.entity.StudentProfile;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.FeeStructureRepository;
import com.scienceacademy.repository.InvoiceRepository;
import com.scienceacademy.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FeeStructureRepository feeStructureRepository;

    @Transactional(readOnly = true)
    public List<InvoiceResponse> findAll() {
        return invoiceRepository.findAllByOrderByDueDateDesc().stream().map(InvoiceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> findForStudent(UUID studentId) {
        return invoiceRepository.findByStudent_IdOrderByDueDateDesc(studentId).stream().map(InvoiceResponse::from).toList();
    }

    @Transactional
    public List<InvoiceResponse> createForStudents(CreateInvoiceRequest request) {
        FeeStructure feeStructure = null;
        if (request.feeStructureId() != null) {
            feeStructure = feeStructureRepository.findById(request.feeStructureId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Fee structure not found"));
        }

        BigDecimal amount = request.amountOverride() != null
                ? request.amountOverride()
                : (feeStructure != null ? feeStructure.getAmount() : null);
        if (amount == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Either feeStructureId or amountOverride is required");
        }

        String description = request.description() != null && !request.description().isBlank()
                ? request.description()
                : (feeStructure != null ? feeStructure.getName() : "Fee");

        FeeStructure finalFeeStructure = feeStructure;
        return request.studentIds().stream().map(studentId -> {
            StudentProfile student = studentProfileRepository.findById(studentId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found: " + studentId));

            Invoice invoice = new Invoice();
            invoice.setStudent(student);
            invoice.setFeeStructure(finalFeeStructure);
            invoice.setDescription(description);
            invoice.setAmount(amount);
            invoice.setDueDate(request.dueDate());
            invoice.setStatus(InvoiceStatus.PENDING);

            return InvoiceResponse.from(invoiceRepository.save(invoice));
        }).toList();
    }

    @Transactional
    public void cancel(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invoice not found"));
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new ApiException(HttpStatus.CONFLICT, "Cannot cancel a paid invoice");
        }
        invoice.setStatus(InvoiceStatus.CANCELLED);
        invoiceRepository.save(invoice);
    }
}
