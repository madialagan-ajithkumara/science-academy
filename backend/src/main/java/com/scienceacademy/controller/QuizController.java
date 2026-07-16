package com.scienceacademy.controller;

import com.scienceacademy.dto.*;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.QuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<QuizSummaryResponse> create(
            @Valid @RequestBody CreateQuizRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.create(principal.getId(), request));
    }

    @GetMapping("/teacher")
    @PreAuthorize("hasRole('TEACHER')")
    public List<QuizSummaryResponse> forTeacher(@AuthenticationPrincipal UserPrincipal principal) {
        return quizService.findForTeacher(principal.getId());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<QuizSummaryResponse> forStudent(@AuthenticationPrincipal UserPrincipal principal) {
        return quizService.findForStudent(principal.getId());
    }

    @GetMapping("/{id}/attempt")
    @PreAuthorize("hasRole('STUDENT')")
    public QuizDetailResponse getForAttempt(@PathVariable UUID id, @AuthenticationPrincipal UserPrincipal principal) {
        return quizService.getForAttempt(id, principal.getId());
    }

    @PostMapping("/{id}/attempt")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<QuizResultResponse> submit(
            @PathVariable UUID id,
            @Valid @RequestBody SubmitQuizRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.submit(id, principal.getId(), request));
    }

    @GetMapping("/{id}/result")
    @PreAuthorize("hasRole('STUDENT')")
    public QuizResultResponse getResult(@PathVariable UUID id, @AuthenticationPrincipal UserPrincipal principal) {
        return quizService.getResult(id, principal.getId());
    }
}
