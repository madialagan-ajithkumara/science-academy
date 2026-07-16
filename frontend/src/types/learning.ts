export interface AttachmentDto {
  id: string;
  fileName: string;
  contentType?: string | null;
}

export interface SubmissionDto {
  id: string;
  studentId: string;
  studentName: string;
  fileName: string;
  submittedAt: string;
  status: "SUBMITTED" | "LATE" | "GRADED";
  grade?: number | null;
  feedback?: string | null;
}

export interface HomeworkDto {
  id: string;
  title: string;
  description?: string | null;
  dueDate: string;
  subjectId: string;
  subjectName: string;
  classroomId: string;
  classroomName: string;
  attachments: AttachmentDto[];
  mySubmission?: SubmissionDto | null;
}

export type ResourceType = "NOTES" | "PAST_PAPER" | "VIDEO" | "REFERENCE";

export interface ResourceDto {
  id: string;
  title: string;
  type: ResourceType;
  subjectId: string;
  subjectName: string;
  fileName: string;
  contentType?: string | null;
  createdAt: string;
  bookmarked: boolean;
}

export interface QuizSummaryDto {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  timeLimitMinutes?: number | null;
  questionCount: number;
  attempted: boolean;
  score?: number | null;
}

export interface QuizAttemptQuestionDto {
  id: string;
  questionText: string;
  options: string[];
}

export interface QuizDetailDto {
  id: string;
  title: string;
  timeLimitMinutes?: number | null;
  questions: QuizAttemptQuestionDto[];
}

export interface QuizAnswerResultDto {
  questionId: string;
  questionText: string;
  options: string[];
  selectedOptionIndex: number | null;
  correctOptionIndex: number;
  correct: boolean;
}

export interface QuizResultDto {
  attemptId: string;
  score: number;
  totalQuestions: number;
  answers: QuizAnswerResultDto[];
}

export interface QuizQuestionDraft {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
}
