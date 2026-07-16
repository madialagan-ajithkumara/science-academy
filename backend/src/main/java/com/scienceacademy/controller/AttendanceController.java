package com.scienceacademy.controller;

import com.scienceacademy.dto.*;
import com.scienceacademy.entity.ParentProfile;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.ParentProfileRepository;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final ParentProfileRepository parentProfileRepository;

    @GetMapping("/roster")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN')")
    public List<AttendanceRosterEntry> roster(
            @RequestParam UUID classroomId,
            @RequestParam UUID subjectId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return attendanceService.getRoster(classroomId, subjectId, date);
    }

    @PostMapping("/mark")
    @PreAuthorize("hasRole('TEACHER')")
    public List<AttendanceRecordResponse> mark(
            @Valid @RequestBody MarkAttendanceRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return attendanceService.markBulk(request, principal.getId());
    }

    @GetMapping("/summary/me")
    @PreAuthorize("hasRole('STUDENT')")
    public AttendanceSummaryResponse mySummary(@AuthenticationPrincipal UserPrincipal principal) {
        return attendanceService.getSummary(principal.getId());
    }

    @GetMapping("/history/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<AttendanceRecordResponse> myHistory(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return attendanceService.getStudentHistory(principal.getId(), from, to);
    }

    @GetMapping("/summary/{studentId}")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN','PARENT')")
    public AttendanceSummaryResponse summary(@PathVariable UUID studentId, @AuthenticationPrincipal UserPrincipal principal) {
        assertParentCanViewOrElevated(studentId, principal);
        return attendanceService.getSummary(studentId);
    }

    @GetMapping("/history/{studentId}")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN','PARENT')")
    public List<AttendanceRecordResponse> history(
            @PathVariable UUID studentId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        assertParentCanViewOrElevated(studentId, principal);
        return attendanceService.getStudentHistory(studentId, from, to);
    }

    @GetMapping("/today-overview")
    @PreAuthorize("hasAnyRole('TEACHER','SUPER_ADMIN')")
    public AttendanceService.TodayOverview todayOverview() {
        return attendanceService.getTodayOverview();
    }

    /** Parents may only view their own linked children; teachers/admins can view anyone. */
    private void assertParentCanViewOrElevated(UUID studentId, UserPrincipal principal) {
        if (!"PARENT".equals(principal.getRole())) {
            return;
        }
        ParentProfile parent = parentProfileRepository.findById(principal.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parent profile not found"));
        boolean linked = parent.getChildren().stream().anyMatch(c -> c.getId().equals(studentId));
        if (!linked) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not linked to this student");
        }
    }
}
