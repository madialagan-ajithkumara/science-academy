package com.scienceacademy.repository;

import com.scienceacademy.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, UUID> {
    boolean existsByStudentCode(String studentCode);

    Optional<StudentProfile> findByStudentCode(String studentCode);

    List<StudentProfile> findByClassroom_Id(UUID classroomId);
}
