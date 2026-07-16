package com.scienceacademy.repository;

import com.scienceacademy.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    List<Payment> findByInvoice_IdOrderByPaidAtDesc(UUID invoiceId);

    List<Payment> findByPaidAtBetween(Instant from, Instant to);

    List<Payment> findAllByOrderByPaidAtDesc();
}
