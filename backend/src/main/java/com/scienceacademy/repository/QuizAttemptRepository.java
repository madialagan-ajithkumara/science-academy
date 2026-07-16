package com.scienceacademy.repository;

import com.scienceacademy.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {
    Optional<QuizAttempt> findByQuiz_IdAndStudent_Id(UUID quizId, UUID studentId);

    List<QuizAttempt> findByQuiz_Id(UUID quizId);

    List<QuizAttempt> findByStudent_Id(UUID studentId);
}
