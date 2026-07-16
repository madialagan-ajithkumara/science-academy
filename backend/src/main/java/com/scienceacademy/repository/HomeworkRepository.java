package com.scienceacademy.repository;

import com.scienceacademy.entity.Homework;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface HomeworkRepository extends JpaRepository<Homework, UUID> {
    List<Homework> findByTeacher_IdOrderByDueDateDesc(UUID teacherId);

    List<Homework> findByClassroom_IdOrderByDueDateDesc(UUID classroomId);

    List<Homework> findByClassroom_IdAndSubject_InOrderByDueDateDesc(UUID classroomId, List<com.scienceacademy.entity.Subject> subjects);
}
