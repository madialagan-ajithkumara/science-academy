package com.scienceacademy.dto;

import com.scienceacademy.entity.Subject;

import java.util.UUID;

public record SubjectResponse(UUID id, String name, String code, String description) {
    public static SubjectResponse from(Subject subject) {
        return new SubjectResponse(subject.getId(), subject.getName(), subject.getCode(), subject.getDescription());
    }
}
