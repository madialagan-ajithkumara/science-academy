package com.scienceacademy.dto;

import java.util.UUID;

public record AttendanceRosterEntry(
        UUID studentId,
        String studentCode,
        String studentName,
        String status // PRESENT | ABSENT | LATE | null if unmarked
) {
}
