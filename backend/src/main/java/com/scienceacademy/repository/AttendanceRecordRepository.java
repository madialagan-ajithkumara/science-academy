package com.scienceacademy.repository;

import com.scienceacademy.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, UUID> {

    Optional<AttendanceRecord> findByStudent_IdAndSubject_IdAndSessionDate(UUID studentId, UUID subjectId, LocalDate sessionDate);

    List<AttendanceRecord> findByClassroom_IdAndSubject_IdAndSessionDate(UUID classroomId, UUID subjectId, LocalDate sessionDate);

    List<AttendanceRecord> findByStudent_IdOrderBySessionDateDesc(UUID studentId);

    List<AttendanceRecord> findByStudent_IdAndSessionDateBetweenOrderBySessionDateDesc(UUID studentId, LocalDate from, LocalDate to);

    List<AttendanceRecord> findBySessionDate(LocalDate sessionDate);

    List<AttendanceRecord> findByClassroom_IdAndSessionDateBetween(UUID classroomId, LocalDate from, LocalDate to);
}
