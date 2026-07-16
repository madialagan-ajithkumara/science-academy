package com.scienceacademy.service;

import com.scienceacademy.dto.ParentRequest;
import com.scienceacademy.dto.ParentResponse;
import com.scienceacademy.entity.ParentProfile;
import com.scienceacademy.entity.Role;
import com.scienceacademy.entity.StudentProfile;
import com.scienceacademy.entity.User;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.ParentProfileRepository;
import com.scienceacademy.repository.StudentProfileRepository;
import com.scienceacademy.repository.UserRepository;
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
public class ParentService {

    private final ParentProfileRepository parentProfileRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public ParentResponse findOwnProfile(UUID id) {
        return ParentResponse.from(getProfile(id));
    }

    @Transactional(readOnly = true)
    public List<ParentResponse> findAll() {
        return parentProfileRepository.findAll().stream().map(ParentResponse::from).toList();
    }

    @Transactional
    public ParentResponse create(ParentRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "A user with this email already exists");
        }

        User user = new User();
        user.setRole(Role.PARENT);
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        String temporaryPassword = PasswordGenerator.generate();
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user = userRepository.save(user);

        ParentProfile profile = new ParentProfile();
        profile.setUser(user);
        profile.setChildren(resolveChildren(request.studentIds()));

        profile = parentProfileRepository.save(profile);
        return ParentResponse.from(profile, temporaryPassword);
    }

    @Transactional
    public ParentResponse update(UUID id, ParentRequest request) {
        ParentProfile profile = getProfile(id);
        User user = profile.getUser();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setUsername(request.username());
        user.setPhoneNumber(request.phoneNumber());

        profile.setChildren(resolveChildren(request.studentIds()));
        return ParentResponse.from(parentProfileRepository.save(profile));
    }

    @Transactional
    public void delete(UUID id) {
        ParentProfile profile = getProfile(id);
        parentProfileRepository.delete(profile);
        userRepository.delete(profile.getUser());
    }

    private Set<StudentProfile> resolveChildren(List<UUID> studentIds) {
        Set<StudentProfile> children = new HashSet<>();
        if (studentIds != null) {
            children.addAll(studentProfileRepository.findAllById(studentIds));
        }
        return children;
    }

    private ParentProfile getProfile(UUID id) {
        return parentProfileRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parent not found"));
    }
}
