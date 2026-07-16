package com.scienceacademy.repository;

import com.scienceacademy.entity.Invoice;
import com.scienceacademy.entity.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    List<Invoice> findByStudent_IdOrderByDueDateDesc(UUID studentId);

    List<Invoice> findAllByOrderByDueDateDesc();

    List<Invoice> findByStatus(InvoiceStatus status);
}
