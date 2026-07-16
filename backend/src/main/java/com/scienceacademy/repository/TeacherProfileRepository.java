package com.scienceacademy.repository;

import com.scienceacademy.entity.TeacherProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface TeacherProfileRepository extends JpaRepository<TeacherProfile, UUID> {
}
