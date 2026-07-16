package com.scienceacademy.service;

import com.scienceacademy.dto.*;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HomeworkService {

    private final HomeworkRepository homeworkRepository;
    private final HomeworkSubmissionRepository submissionRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final TeacherProfileRepository teacherProfileRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StorageService storageService;

    @Transactional
    public HomeworkResponse create(UUID teacherId, CreateHomeworkRequest request) {
        TeacherProfile teacher = teacherProfileRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));
        Subject subject = subjectRepository.findById(request.subjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));
        Classroom classroom = classroomRepository.findById(request.classroomId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));

        Homework hw = new Homework();
        hw.setTeacher(teacher);
        hw.setSubject(subject);
        hw.setClassroom(classroom);
        hw.setTitle(request.title());
        hw.setDescription(request.description());
        hw.setDueDate(request.dueDate());

        return HomeworkResponse.from(homeworkRepository.save(hw));
    }

    @Transactional
    public AttachmentResponse addAttachment(UUID homeworkId, MultipartFile file) {
        Homework hw = getHomework(homeworkId);
        String path = storageService.store("homework/" + homeworkId, file);

        HomeworkAttachment attachment = new HomeworkAttachment();
        attachment.setHomework(hw);
        attachment.setFileName(file.getOriginalFilename());
        attachment.setStoragePath(path);
        attachment.setContentType(file.getContentType());
        hw.getAttachments().add(attachment);
        homeworkRepository.save(hw);

        return AttachmentResponse.from(attachment);
    }

    @Transactional(readOnly = true)
    public List<HomeworkResponse> findForTeacher(UUID teacherId) {
        return homeworkRepository.findByTeacher_IdOrderByDueDateDesc(teacherId).stream()
                .map(HomeworkResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<HomeworkResponse> findForStudent(UUID studentId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));
        if (student.getClassroom() == null) {
            return List.of();
        }
        return homeworkRepository
                .findByClassroom_IdAndSubject_InOrderByDueDateDesc(student.getClassroom().getId(), student.getSubjects().stream().toList())
                .stream()
                .map(hw -> {
                    var submission = submissionRepository.findByHomework_IdAndStudent_Id(hw.getId(), studentId)
                            .map(SubmissionResponse::from).orElse(null);
                    return HomeworkResponse.from(hw, submission);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SubmissionResponse> submissionsFor(UUID homeworkId) {
        return submissionRepository.findByHomework_Id(homeworkId).stream().map(SubmissionResponse::from).toList();
    }

    @Transactional
    public SubmissionResponse submit(UUID homeworkId, UUID studentId, MultipartFile file) {
        Homework hw = getHomework(homeworkId);
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));

        HomeworkSubmission submission = submissionRepository.findByHomework_IdAndStudent_Id(homeworkId, studentId)
                .orElseGet(HomeworkSubmission::new);

        String path = storageService.store("submissions/" + homeworkId, file);
        submission.setHomework(hw);
        submission.setStudent(student);
        submission.setFileName(file.getOriginalFilename());
        submission.setStoragePath(path);
        submission.setContentType(file.getContentType());
        submission.setStatus(LocalDate.now().isAfter(hw.getDueDate()) ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED);

        return SubmissionResponse.from(submissionRepository.save(submission));
    }

    @Transactional
    public SubmissionResponse grade(UUID submissionId, GradeSubmissionRequest request) {
        HomeworkSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Submission not found"));
        submission.setGrade(request.grade());
        submission.setFeedback(request.feedback());
        submission.setStatus(SubmissionStatus.GRADED);
        return SubmissionResponse.from(submissionRepository.save(submission));
    }

    private Homework getHomework(UUID id) {
        return homeworkRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Homework not found"));
    }
}
