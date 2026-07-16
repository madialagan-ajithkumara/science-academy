package com.scienceacademy.repository;

import com.scienceacademy.entity.ParentProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ParentProfileRepository extends JpaRepository<ParentProfile, UUID> {
}
