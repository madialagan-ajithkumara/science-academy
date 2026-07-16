package com.scienceacademy.service;

import com.scienceacademy.dto.*;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private static final double LOW_ATTENDANCE_THRESHOLD = 75.0;
    private static final int CONSECUTIVE_ABSENCE_ALERT = 3;

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final TeacherProfileRepository teacherProfileRepository;

    @Transactional(readOnly = true)
    public List<AttendanceRosterEntry> getRoster(UUID classroomId, UUID subjectId, LocalDate date) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));

        List<StudentProfile> classStudents = studentProfileRepository.findByClassroom_Id(classroomId).stream()
                .filter(s -> s.getSubjects().contains(subject))
                .sorted(Comparator.comparing(s -> s.getUser().getFullName()))
                .toList();

        return classStudents.stream()
                .map(s -> {
                    var existing = attendanceRecordRepository
                            .findByStudent_IdAndSubject_IdAndSessionDate(s.getId(), subjectId, date);
                    return new AttendanceRosterEntry(
                            s.getId(),
                            s.getStudentCode(),
                            s.getUser().getFullName(),
                            existing.map(r -> r.getStatus().name()).orElse(null)
                    );
                })
                .toList();
    }

    @Transactional
    public List<AttendanceRecordResponse> markBulk(MarkAttendanceRequest request, UUID teacherId) {
        Classroom classroom = classroomRepository.findById(request.classroomId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));
        Subject subject = subjectRepository.findById(request.subjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));
        TeacherProfile teacher = teacherProfileRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));

        return request.entries().stream().map(entry -> {
            StudentProfile student = studentProfileRepository.findById(entry.studentId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found: " + entry.studentId()));

            AttendanceRecord record = attendanceRecordRepository
                    .findByStudent_IdAndSubject_IdAndSessionDate(student.getId(), subject.getId(), request.sessionDate())
                    .orElseGet(AttendanceRecord::new);

            record.setStudent(student);
            record.setSubject(subject);
            record.setClassroom(classroom);
            record.setTeacher(teacher);
            record.setSessionDate(request.sessionDate());
            record.setStatus(entry.status());
            record.setMethod(AttendanceMethod.MANUAL);

            return AttendanceRecordResponse.from(attendanceRecordRepository.save(record));
        }).toList();
    }

    @Transactional(readOnly = true)
    public AttendanceSummaryResponse getSummary(UUID studentId) {
        if (!studentProfileRepository.existsById(studentId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Student not found");
        }

        List<AttendanceRecord> records = attendanceRecordRepository.findByStudent_IdOrderBySessionDateDesc(studentId);

        long present = records.stream().filter(r -> r.getStatus() == AttendanceStatus.PRESENT).count();
        long late = records.stream().filter(r -> r.getStatus() == AttendanceStatus.LATE).count();
        long absent = records.stream().filter(r -> r.getStatus() == AttendanceStatus.ABSENT).count();
        long total = records.size();
        double percentage = total == 0 ? 100.0 : (present + late) * 100.0 / total;

        int consecutiveAbsences = 0;
        for (AttendanceRecord r : records) {
            if (r.getStatus() == AttendanceStatus.ABSENT) {
                consecutiveAbsences++;
            } else {
                break;
            }
        }

        return new AttendanceSummaryResponse(
                studentId,
                present,
                absent,
                late,
                total,
                Math.round(percentage * 10) / 10.0,
                consecutiveAbsences,
                percentage < LOW_ATTENDANCE_THRESHOLD,
                consecutiveAbsences >= CONSECUTIVE_ABSENCE_ALERT
        );
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordResponse> getStudentHistory(UUID studentId, LocalDate from, LocalDate to) {
        List<AttendanceRecord> records = (from != null && to != null)
                ? attendanceRecordRepository.findByStudent_IdAndSessionDateBetweenOrderBySessionDateDesc(studentId, from, to)
                : attendanceRecordRepository.findByStudent_IdOrderBySessionDateDesc(studentId);
        return records.stream().map(AttendanceRecordResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TodayOverview getTodayOverview() {
        LocalDate today = LocalDate.now();
        List<AttendanceRecord> todayRecords = attendanceRecordRepository.findBySessionDate(today);
        long present = todayRecords.stream().filter(r -> r.getStatus() == AttendanceStatus.PRESENT).count();
        long absent = todayRecords.stream().filter(r -> r.getStatus() == AttendanceStatus.ABSENT).count();
        long late = todayRecords.stream().filter(r -> r.getStatus() == AttendanceStatus.LATE).count();
        return new TodayOverview(today, present, absent, late, todayRecords.size());
    }

    public record TodayOverview(LocalDate date, long present, long absent, long late, long totalMarked) {
    }
}
