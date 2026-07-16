package com.scienceacademy.dto;

import com.scienceacademy.entity.AcademicStatus;
import jakarta.validation.constraints.NotNull;

public record StudentStatusRequest(@NotNull AcademicStatus academicStatus) {
}
