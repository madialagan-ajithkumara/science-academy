package com.scienceacademy.controller;

import com.scienceacademy.dto.QrCheckInRequest;
import com.scienceacademy.dto.QrSessionRequest;
import com.scienceacademy.dto.QrSessionResponse;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.QrAttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/attendance/qr")
@RequiredArgsConstructor
public class QrAttendanceController {

    private final QrAttendanceService qrAttendanceService;

    @PostMapping("/sessions")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<QrSessionResponse> createSession(
            @Valid @RequestBody QrSessionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(qrAttendanceService.createSession(principal.getId(), request));
    }

    @PostMapping("/check-in")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> checkIn(
            @Valid @RequestBody QrCheckInRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        qrAttendanceService.checkIn(request.token(), principal.getId());
        return ResponseEntity.noContent().build();
    }
}
