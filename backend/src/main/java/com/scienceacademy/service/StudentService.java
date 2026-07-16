package com.scienceacademy.service;

import com.scienceacademy.dto.StudentRequest;
import com.scienceacademy.dto.StudentResponse;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<StudentResponse> findAll() {
        return studentProfileRepository.findAll().stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(UUID id) {
        return StudentResponse.from(getProfile(id));
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "A user with this email already exists");
        }

        User user = new User();
        user.setRole(Role.STUDENT);
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        String temporaryPassword = PasswordGenerator.generate();
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user = userRepository.save(user);

        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setStudentCode(generateStudentCode());
        applyFields(profile, request);

        profile = studentProfileRepository.save(profile);
        return StudentResponse.from(profile, temporaryPassword);
    }

    @Transactional
    public StudentResponse update(UUID id, StudentRequest request) {
        StudentProfile profile = getProfile(id);
        User user = profile.getUser();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        applyFields(profile, request);
        return StudentResponse.from(studentProfileRepository.save(profile));
    }

    @Transactional
    public StudentResponse setAcademicStatus(UUID id, AcademicStatus status) {
        StudentProfile profile = getProfile(id);
        profile.setAcademicStatus(status);
        // Suspending/withdrawing academically also locks portal access; re-activating restores it.
        profile.getUser().setStatus(status == AcademicStatus.ACTIVE ? UserStatus.ACTIVE : UserStatus.SUSPENDED);
        return StudentResponse.from(studentProfileRepository.save(profile));
    }

    @Transactional
    public void delete(UUID id) {
        StudentProfile profile = getProfile(id);
        studentProfileRepository.delete(profile);
        userRepository.delete(profile.getUser());
    }

    private void applyFields(StudentProfile profile, StudentRequest request) {
        profile.setDateOfBirth(request.dateOfBirth());
        profile.setGender(request.gender());
        profile.setAddress(request.address());
        profile.setStream(request.stream());
        profile.setAdmissionDate(request.admissionDate());

        if (request.classroomId() != null) {
            Classroom classroom = classroomRepository.findById(request.classroomId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));
            profile.setClassroom(classroom);
        } else {
            profile.setClassroom(null);
        }

        Set<Subject> subjects = new HashSet<>();
        if (request.subjectIds() != null) {
            subjects.addAll(subjectRepository.findAllById(request.subjectIds()));
        }
        profile.setSubjects(subjects);
    }

    private String generateStudentCode() {
        String year = String.valueOf(Year.now().getValue());
        String candidate;
        do {
            int suffix = (int) (Math.random() * 900000) + 100000;
            candidate = "SA-" + year + "-" + suffix;
        } while (studentProfileRepository.existsByStudentCode(candidate));
        return candidate;
    }

    private StudentProfile getProfile(UUID id) {
        return studentProfileRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));
    }
}
