package com.scienceacademy.repository;

import com.scienceacademy.entity.QrAttendanceSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface QrAttendanceSessionRepository extends JpaRepository<QrAttendanceSession, UUID> {
    Optional<QrAttendanceSession> findByToken(String token);
}
