package com.scienceacademy.dto;

import com.scienceacademy.entity.AttendanceRecord;

import java.time.LocalDate;
import java.util.UUID;

public record AttendanceRecordResponse(
        UUID id,
        UUID studentId,
        String studentName,
        UUID subjectId,
        String subjectName,
        LocalDate sessionDate,
        String status,
        String method
) {
    public static AttendanceRecordResponse from(AttendanceRecord r) {
        return new AttendanceRecordResponse(
                r.getId(),
                r.getStudent().getId(),
                r.getStudent().getUser().getFullName(),
                r.getSubject().getId(),
                r.getSubject().getName(),
                r.getSessionDate(),
                r.getStatus().name(),
                r.getMethod().name()
        );
    }
}
