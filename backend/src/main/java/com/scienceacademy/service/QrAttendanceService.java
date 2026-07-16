package com.scienceacademy.service;

import com.scienceacademy.dto.QrSessionRequest;
import com.scienceacademy.dto.QrSessionResponse;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;

/**
 * Simplified QR attendance flow: a teacher opens a session for a classroom+subject+date and
 * gets a short-lived token (rendered as a QR code by the frontend). Students "scan" it, which in
 * this implementation means their app posts the decoded token to the check-in endpoint. Actual
 * camera-based scanning happens client-side; the backend only needs the token round-trip.
 */
@Service
@RequiredArgsConstructor
public class QrAttendanceService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long SESSION_TTL_MINUTES = 15;

    private final QrAttendanceSessionRepository qrAttendanceSessionRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final TeacherProfileRepository teacherProfileRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final StudentProfileRepository studentProfileRepository;

    @Transactional
    public QrSessionResponse createSession(UUID teacherId, QrSessionRequest request) {
        TeacherProfile teacher = teacherProfileRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));
        Subject subject = subjectRepository.findById(request.subjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));
        Classroom classroom = classroomRepository.findById(request.classroomId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));

        QrAttendanceSession session = new QrAttendanceSession();
        session.setTeacher(teacher);
        session.setSubject(subject);
        session.setClassroom(classroom);
        session.setSessionDate(request.sessionDate());
        session.setToken(generateToken());
        session.setExpiresAt(Instant.now().plus(SESSION_TTL_MINUTES, ChronoUnit.MINUTES));

        qrAttendanceSessionRepository.save(session);
        return new QrSessionResponse(session.getToken(), session.getExpiresAt());
    }

    @Transactional
    public void checkIn(String token, UUID studentId) {
        QrAttendanceSession session = qrAttendanceSessionRepository.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid QR code"));

        if (session.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.GONE, "This QR code has expired");
        }

        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));

        if (student.getClassroom() == null || !student.getClassroom().getId().equals(session.getClassroom().getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not enrolled in this classroom");
        }

        AttendanceRecord record = attendanceRecordRepository
                .findByStudent_IdAndSubject_IdAndSessionDate(studentId, session.getSubject().getId(), session.getSessionDate())
                .orElseGet(AttendanceRecord::new);

        record.setStudent(student);
        record.setSubject(session.getSubject());
        record.setClassroom(session.getClassroom());
        record.setTeacher(session.getTeacher());
        record.setSessionDate(session.getSessionDate());
        record.setStatus(AttendanceStatus.PRESENT);
        record.setMethod(AttendanceMethod.QR);

        attendanceRecordRepository.save(record);
    }

    private String generateToken() {
        byte[] bytes = new byte[24];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
