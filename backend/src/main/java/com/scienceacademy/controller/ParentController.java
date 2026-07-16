package com.scienceacademy.controller;

import com.scienceacademy.dto.ParentRequest;
import com.scienceacademy.dto.ParentResponse;
import com.scienceacademy.security.UserPrincipal;
import com.scienceacademy.service.ParentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/parents")
@RequiredArgsConstructor
public class ParentController {

    private final ParentService parentService;

    @GetMapping("/me")
    @PreAuthorize("hasRole('PARENT')")
    public ParentResponse me(@AuthenticationPrincipal UserPrincipal principal) {
        return parentService.findOwnProfile(principal.getId());
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<ParentResponse> list() {
        return parentService.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ParentResponse> create(@Valid @RequestBody ParentRequest request) {
        return ResponseEntity.ok(parentService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ParentResponse> update(@PathVariable UUID id, @Valid @RequestBody ParentRequest request) {
        return ResponseEntity.ok(parentService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        parentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
