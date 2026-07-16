package com.scienceacademy.dto;

import com.scienceacademy.entity.AttendanceStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record MarkAttendanceRequest(
        @NotNull UUID classroomId,
        @NotNull UUID subjectId,
        @NotNull LocalDate sessionDate,
        @NotEmpty List<Entry> entries
) {
    public record Entry(@NotNull UUID studentId, @NotNull AttendanceStatus status) {
    }
}
