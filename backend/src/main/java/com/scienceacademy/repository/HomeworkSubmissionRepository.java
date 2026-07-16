package com.scienceacademy.repository;

import com.scienceacademy.entity.HomeworkSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HomeworkSubmissionRepository extends JpaRepository<HomeworkSubmission, UUID> {
    List<HomeworkSubmission> findByHomework_Id(UUID homeworkId);

    Optional<HomeworkSubmission> findByHomework_IdAndStudent_Id(UUID homeworkId, UUID studentId);

    List<HomeworkSubmission> findByStudent_Id(UUID studentId);
}
