package com.scienceacademy.service;

import com.scienceacademy.dto.ResourceResponse;
import com.scienceacademy.entity.LearningResource;
import com.scienceacademy.entity.ResourceType;
import com.scienceacademy.entity.StudentProfile;
import com.scienceacademy.entity.Subject;
import com.scienceacademy.entity.TeacherProfile;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.LearningResourceRepository;
import com.scienceacademy.repository.StudentProfileRepository;
import com.scienceacademy.repository.SubjectRepository;
import com.scienceacademy.repository.TeacherProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LearningResourceService {

    private final LearningResourceRepository resourceRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherProfileRepository teacherProfileRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StorageService storageService;

    @Transactional
    public ResourceResponse upload(UUID teacherId, UUID subjectId, String title, ResourceType type, MultipartFile file) {
        TeacherProfile teacher = teacherProfileRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));

        String path = storageService.store("resources/" + subjectId, file);

        LearningResource resource = new LearningResource();
        resource.setTeacher(teacher);
        resource.setSubject(subject);
        resource.setTitle(title);
        resource.setType(type);
        resource.setFileName(file.getOriginalFilename());
        resource.setStoragePath(path);
        resource.setContentType(file.getContentType());

        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> findAllForAdminOrTeacher() {
        return resourceRepository.findAllByOrderByCreatedAtDesc().stream().map(ResourceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ResourceResponse> findForStudent(UUID studentId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));
        List<UUID> subjectIds = student.getSubjects().stream().map(Subject::getId).toList();
        if (subjectIds.isEmpty()) return List.of();

        return resourceRepository.findBySubject_IdInOrderByCreatedAtDesc(subjectIds).stream()
                .map(r -> ResourceResponse.from(r, student.getBookmarkedResources().contains(r)))
                .toList();
    }

    @Transactional
    public void toggleBookmark(UUID studentId, UUID resourceId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));
        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resource not found"));

        if (!student.getBookmarkedResources().remove(resource)) {
            student.getBookmarkedResources().add(resource);
        }
        studentProfileRepository.save(student);
    }

    @Transactional
    public void delete(UUID id) {
        LearningResource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resource not found"));
        storageService.delete(resource.getStoragePath());
        resourceRepository.delete(resource);
    }

    public LearningResource get(UUID id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resource not found"));
    }
}
