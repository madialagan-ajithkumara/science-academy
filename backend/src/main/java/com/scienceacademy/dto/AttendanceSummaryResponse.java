package com.scienceacademy.dto;

import java.util.UUID;

public record AttendanceSummaryResponse(
        UUID studentId,
        long presentCount,
        long absentCount,
        long lateCount,
        long totalSessions,
        double attendancePercentage,
        int currentConsecutiveAbsences,
        boolean belowThresholdAlert,
        boolean consecutiveAbsenceAlert
) {
}
