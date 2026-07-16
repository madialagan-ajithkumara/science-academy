package com.scienceacademy.service;

import com.scienceacademy.dto.TeacherRequest;
import com.scienceacademy.dto.TeacherResponse;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherProfileRepository teacherProfileRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<TeacherResponse> findAll() {
        return teacherProfileRepository.findAll().stream().map(TeacherResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TeacherResponse findById(UUID id) {
        return TeacherResponse.from(getProfile(id));
    }

    @Transactional
    public TeacherResponse create(TeacherRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "A user with this email already exists");
        }

        User user = new User();
        user.setRole(Role.TEACHER);
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        String temporaryPassword = PasswordGenerator.generate();
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user = userRepository.save(user);

        TeacherProfile profile = new TeacherProfile();
        profile.setUser(user);
        profile.setNicNumber(request.nicNumber());
        profile.setHireDate(request.hireDate());
        profile.setBio(request.bio());
        applyAssignments(profile, request);

        profile = teacherProfileRepository.save(profile);
        return TeacherResponse.from(profile, temporaryPassword);
    }

    @Transactional
    public TeacherResponse update(UUID id, TeacherRequest request) {
        TeacherProfile profile = getProfile(id);
        User user = profile.getUser();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        profile.setNicNumber(request.nicNumber());
        profile.setHireDate(request.hireDate());
        profile.setBio(request.bio());
        applyAssignments(profile, request);

        return TeacherResponse.from(teacherProfileRepository.save(profile));
    }

    @Transactional
    public void setDisabled(UUID id, boolean disabled) {
        TeacherProfile profile = getProfile(id);
        profile.getUser().setStatus(disabled ? UserStatus.DISABLED : UserStatus.ACTIVE);
    }

    @Transactional
    public void delete(UUID id) {
        TeacherProfile profile = getProfile(id);
        teacherProfileRepository.delete(profile);
        userRepository.delete(profile.getUser());
    }

    private void applyAssignments(TeacherProfile profile, TeacherRequest request) {
        Set<Subject> subjects = new HashSet<>();
        if (request.subjectIds() != null) {
            subjects.addAll(subjectRepository.findAllById(request.subjectIds()));
        }
        profile.setSubjects(subjects);

        Set<Classroom> classrooms = new HashSet<>();
        if (request.classroomIds() != null) {
            classrooms.addAll(classroomRepository.findAllById(request.classroomIds()));
        }
        profile.setClassrooms(classrooms);
    }

    private TeacherProfile getProfile(UUID id) {
        return teacherProfileRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));
    }
}
