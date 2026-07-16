package com.scienceacademy.repository;

import com.scienceacademy.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuizRepository extends JpaRepository<Quiz, UUID> {
    List<Quiz> findByTeacher_IdOrderByCreatedAtDesc(UUID teacherId);

    List<Quiz> findByClassroom_IdOrderByCreatedAtDesc(UUID classroomId);
}
