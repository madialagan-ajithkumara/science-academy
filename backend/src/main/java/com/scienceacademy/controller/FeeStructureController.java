package com.scienceacademy.controller;

import com.scienceacademy.dto.FeeStructureRequest;
import com.scienceacademy.dto.FeeStructureResponse;
import com.scienceacademy.service.FeeStructureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/fee-structures")
@RequiredArgsConstructor
public class FeeStructureController {

    private final FeeStructureService feeStructureService;

    // Any authenticated role can list fee categories (needed to display invoice descriptions).
    @GetMapping
    public List<FeeStructureResponse> list() {
        return feeStructureService.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<FeeStructureResponse> create(@Valid @RequestBody FeeStructureRequest request) {
        return ResponseEntity.ok(feeStructureService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<FeeStructureResponse> update(@PathVariable UUID id, @Valid @RequestBody FeeStructureRequest request) {
        return ResponseEntity.ok(feeStructureService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        feeStructureService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
