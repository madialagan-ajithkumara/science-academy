package com.scienceacademy.repository;

import com.scienceacademy.entity.LearningResource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LearningResourceRepository extends JpaRepository<LearningResource, UUID> {
    List<LearningResource> findBySubject_IdInOrderByCreatedAtDesc(List<UUID> subjectIds);

    List<LearningResource> findAllByOrderByCreatedAtDesc();
}
