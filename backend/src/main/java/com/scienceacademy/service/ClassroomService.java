package com.scienceacademy.service;

import com.scienceacademy.dto.ClassroomRequest;
import com.scienceacademy.dto.ClassroomResponse;
import com.scienceacademy.entity.Classroom;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.ClassroomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClassroomService {

    private final ClassroomRepository classroomRepository;

    @Transactional(readOnly = true)
    public List<ClassroomResponse> findAll() {
        return classroomRepository.findAllByOrderByNameAsc().stream().map(ClassroomResponse::from).toList();
    }

    @Transactional
    public ClassroomResponse create(ClassroomRequest request) {
        Classroom classroom = new Classroom();
        classroom.setName(request.name());
        classroom.setStream(request.stream());
        classroom.setCapacity(request.capacity());
        return ClassroomResponse.from(classroomRepository.save(classroom));
    }

    @Transactional
    public ClassroomResponse update(UUID id, ClassroomRequest request) {
        Classroom classroom = classroomRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));
        classroom.setName(request.name());
        classroom.setStream(request.stream());
        classroom.setCapacity(request.capacity());
        return ClassroomResponse.from(classroomRepository.save(classroom));
    }

    @Transactional
    public void delete(UUID id) {
        if (!classroomRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Classroom not found");
        }
        classroomRepository.deleteById(id);
    }
}
