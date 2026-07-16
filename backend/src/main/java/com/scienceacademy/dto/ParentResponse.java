package com.scienceacademy.dto;

import com.scienceacademy.entity.ParentProfile;

import java.util.List;
import java.util.UUID;

public record ParentResponse(
        UUID id,
        String fullName,
        String email,
        String username,
        String phoneNumber,
        String status,
        List<StudentSummary> children,
        String temporaryPassword
) {
    public record StudentSummary(UUID id, String studentCode, String fullName) {
    }

    public static ParentResponse from(ParentProfile profile) {
        return from(profile, null);
    }

    public static ParentResponse from(ParentProfile profile, String temporaryPassword) {
        var user = profile.getUser();
        return new ParentResponse(
                profile.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getUsername(),
                user.getPhoneNumber(),
                user.getStatus().name(),
                profile.getChildren().stream()
                        .map(c -> new StudentSummary(c.getId(), c.getStudentCode(), c.getUser().getFullName()))
                        .toList(),
                temporaryPassword
        );
    }
}
