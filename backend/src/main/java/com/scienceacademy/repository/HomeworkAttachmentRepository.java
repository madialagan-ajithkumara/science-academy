package com.scienceacademy.repository;

import com.scienceacademy.entity.HomeworkAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface HomeworkAttachmentRepository extends JpaRepository<HomeworkAttachment, UUID> {
}
