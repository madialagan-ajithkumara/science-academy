package com.scienceacademy.dto;

import com.scienceacademy.entity.Classroom;

import java.util.UUID;

public record ClassroomResponse(UUID id, String name, String stream, Integer capacity) {
    public static ClassroomResponse from(Classroom classroom) {
        return new ClassroomResponse(classroom.getId(), classroom.getName(), classroom.getStream(), classroom.getCapacity());
    }
}
