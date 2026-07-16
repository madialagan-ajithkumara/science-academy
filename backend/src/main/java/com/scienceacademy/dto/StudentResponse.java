package com.scienceacademy.dto;

import com.scienceacademy.entity.StudentProfile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record StudentResponse(
        UUID id,
        String studentCode,
        String fullName,
        String email,
        String username,
        String phoneNumber,
        String status,
        String academicStatus,
        LocalDate dateOfBirth,
        String gender,
        String address,
        String stream,
        ClassroomResponse classroom,
        LocalDate admissionDate,
        List<SubjectResponse> subjects,
        String temporaryPassword
) {
    public static StudentResponse from(StudentProfile profile) {
        return from(profile, null);
    }

    public static StudentResponse from(StudentProfile profile, String temporaryPassword) {
        var user = profile.getUser();
        return new StudentResponse(
                profile.getId(),
                profile.getStudentCode(),
                user.getFullName(),
                user.getEmail(),
                user.getUsername(),
                user.getPhoneNumber(),
                user.getStatus().name(),
                profile.getAcademicStatus().name(),
                profile.getDateOfBirth(),
                profile.getGender(),
                profile.getAddress(),
                profile.getStream(),
                profile.getClassroom() != null ? ClassroomResponse.from(profile.getClassroom()) : null,
                profile.getAdmissionDate(),
                profile.getSubjects().stream().map(SubjectResponse::from).toList(),
                temporaryPassword
        );
    }
}
