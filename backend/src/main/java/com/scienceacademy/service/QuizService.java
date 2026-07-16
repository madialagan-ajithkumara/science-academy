package com.scienceacademy.service;

import com.scienceacademy.dto.*;
import com.scienceacademy.entity.*;
import com.scienceacademy.exception.ApiException;
import com.scienceacademy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository attemptRepository;
    private final SubjectRepository subjectRepository;
    private final ClassroomRepository classroomRepository;
    private final TeacherProfileRepository teacherProfileRepository;
    private final StudentProfileRepository studentProfileRepository;

    @Transactional
    public QuizSummaryResponse create(UUID teacherId, CreateQuizRequest request) {
        TeacherProfile teacher = teacherProfileRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Teacher not found"));
        Subject subject = subjectRepository.findById(request.subjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found"));
        Classroom classroom = classroomRepository.findById(request.classroomId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));

        Quiz quiz = new Quiz();
        quiz.setTeacher(teacher);
        quiz.setSubject(subject);
        quiz.setClassroom(classroom);
        quiz.setTitle(request.title());
        quiz.setTimeLimitMinutes(request.timeLimitMinutes());

        int position = 0;
        for (QuizQuestionRequest qr : request.questions()) {
            if (qr.correctOptionIndex() < 0 || qr.correctOptionIndex() >= qr.options().size()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "correctOptionIndex out of range for question: " + qr.questionText());
            }
            QuizQuestion question = new QuizQuestion();
            question.setQuiz(quiz);
            question.setQuestionText(qr.questionText());
            question.setOptions(qr.options());
            question.setCorrectOptionIndex(qr.correctOptionIndex());
            question.setPosition(position++);
            quiz.getQuestions().add(question);
        }

        quiz = quizRepository.save(quiz);
        return QuizSummaryResponse.from(quiz, false, null);
    }

    @Transactional(readOnly = true)
    public List<QuizSummaryResponse> findForTeacher(UUID teacherId) {
        return quizRepository.findByTeacher_IdOrderByCreatedAtDesc(teacherId).stream()
                .map(q -> QuizSummaryResponse.from(q, false, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QuizSummaryResponse> findForStudent(UUID studentId) {
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));
        if (student.getClassroom() == null) return List.of();

        return quizRepository.findByClassroom_IdOrderByCreatedAtDesc(student.getClassroom().getId()).stream()
                .filter(q -> student.getSubjects().contains(q.getSubject()))
                .map(q -> {
                    var attempt = attemptRepository.findByQuiz_IdAndStudent_Id(q.getId(), studentId);
                    return QuizSummaryResponse.from(q, attempt.isPresent(), attempt.map(QuizAttempt::getScore).orElse(null));
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public QuizDetailResponse getForAttempt(UUID quizId, UUID studentId) {
        Quiz quiz = getQuiz(quizId);
        if (attemptRepository.findByQuiz_IdAndStudent_Id(quizId, studentId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already attempted this quiz");
        }
        List<QuizAttemptQuestionResponse> questions = quiz.getQuestions().stream()
                .map(q -> new QuizAttemptQuestionResponse(q.getId(), q.getQuestionText(), q.getOptions()))
                .toList();
        return new QuizDetailResponse(quiz.getId(), quiz.getTitle(), quiz.getTimeLimitMinutes(), questions);
    }

    @Transactional
    public QuizResultResponse submit(UUID quizId, UUID studentId, SubmitQuizRequest request) {
        Quiz quiz = getQuiz(quizId);
        StudentProfile student = studentProfileRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found"));

        if (attemptRepository.findByQuiz_IdAndStudent_Id(quizId, studentId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already attempted this quiz");
        }

        Map<UUID, Integer> answerMap = new HashMap<>();
        for (SubmitQuizRequest.AnswerEntry entry : request.answers()) {
            answerMap.put(entry.questionId(), entry.selectedOptionIndex());
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(student);
        attempt.setTotalQuestions(quiz.getQuestions().size());

        int score = 0;
        List<QuizResultResponse.AnswerResult> results = new java.util.ArrayList<>();
        for (QuizQuestion question : quiz.getQuestions()) {
            Integer selected = answerMap.get(question.getId());
            boolean correct = selected != null && selected == question.getCorrectOptionIndex();
            if (correct) score++;

            QuizAnswer answer = new QuizAnswer();
            answer.setAttempt(attempt);
            answer.setQuestion(question);
            answer.setSelectedOptionIndex(selected);
            answer.setCorrect(correct);
            attempt.getAnswers().add(answer);

            results.add(new QuizResultResponse.AnswerResult(
                    question.getId(), question.getQuestionText(), question.getOptions(),
                    selected, question.getCorrectOptionIndex(), correct
            ));
        }

        attempt.setScore(score);
        attempt.setSubmittedAt(java.time.Instant.now());
        attempt = attemptRepository.save(attempt);

        return new QuizResultResponse(attempt.getId(), score, quiz.getQuestions().size(), results);
    }

    @Transactional(readOnly = true)
    public QuizResultResponse getResult(UUID quizId, UUID studentId) {
        QuizAttempt attempt = attemptRepository.findByQuiz_IdAndStudent_Id(quizId, studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No attempt found for this quiz"));

        List<QuizResultResponse.AnswerResult> results = attempt.getAnswers().stream()
                .map(a -> new QuizResultResponse.AnswerResult(
                        a.getQuestion().getId(), a.getQuestion().getQuestionText(), a.getQuestion().getOptions(),
                        a.getSelectedOptionIndex(), a.getQuestion().getCorrectOptionIndex(), a.isCorrect()
                ))
                .toList();

        return new QuizResultResponse(attempt.getId(), attempt.getScore(), attempt.getTotalQuestions(), results);
    }

    private Quiz getQuiz(UUID id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Quiz not found"));
    }
}
