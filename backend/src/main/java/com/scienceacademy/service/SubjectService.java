package com.scienceacademy.service;

import com.scienceacademy.dto.SubjectRequest;
import com.scienceacademy.dto.SubjectResponse;
import com.scienceacademy.entity.Subject;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;

    @Transactional(readOnly = true)
    public List<SubjectResponse> findAll() {
        return subjectRepository.findAllByOrderByNameAsc().stream().map(SubjectResponse::from).toList();
    }

    @Transactional
    public SubjectResponse create(SubjectRequest request) {
        Subject subject = new Subject();
        subject.setName(request.name());
        subject.setCode(request.code());
        subject.setDescription(request.description());
        return SubjectResponse.from(subjectRepository.save(subject));
    }

    @Transactional
    public SubjectResponse update(UUID id, SubjectRequest request) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));
        subject.setName(request.name());
        subject.setCode(request.code());
        subject.setDescription(request.description());
        return SubjectResponse.from(subjectRepository.save(subject));
    }

    @Transactional
    public void delete(UUID id) {
        if (!subjectRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Subject not found");
        }
        subjectRepository.deleteById(id);
    }
}
