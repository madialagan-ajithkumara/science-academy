package com.scienceacademy.service;

import com.scienceacademy.entity.AuditLog;
import com.scienceacademy.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(UUID userId, String action, String entityType, String entityId, String ipAddress) {
        auditLogRepository.save(new AuditLog(userId, action, entityType, entityId, ipAddress));
    }
}
