package com.scienceacademy.dto;

import com.scienceacademy.entity.TeacherProfile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record TeacherResponse(
        UUID id,
        String fullName,
        String email,
        String username,
        String phoneNumber,
        String status,
        String nicNumber,
        LocalDate hireDate,
        String bio,
        List<SubjectResponse> subjects,
        List<ClassroomResponse> classrooms,
        String temporaryPassword // only populated once, right after creation
) {
    public static TeacherResponse from(TeacherProfile profile) {
        return from(profile, null);
    }

    public static TeacherResponse from(TeacherProfile profile, String temporaryPassword) {
        var user = profile.getUser();
        return new TeacherResponse(
                profile.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getUsername(),
                user.getPhoneNumber(),
                user.getStatus().name(),
                profile.getNicNumber(),
                profile.getHireDate(),
                profile.getBio(),
                profile.getSubjects().stream().map(SubjectResponse::from).toList(),
                profile.getClassrooms().stream().map(ClassroomResponse::from).toList(),
                temporaryPassword
        );
    }
}
