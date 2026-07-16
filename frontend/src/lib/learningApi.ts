import { api } from "./api";
import type {
  HomeworkDto,
  QuizDetailDto,
  QuizResultDto,
  QuizSummaryDto,
  ResourceDto,
  ResourceType,
  SubmissionDto,
} from "../types/learning";

/** Downloads use the JWT-authenticated axios instance (a plain <a href> wouldn't carry the token). */
export async function triggerAuthenticatedDownload(path: string, suggestedName?: string) {
  const response = await api.get(path, { responseType: "blob" });
  const blobUrl = window.URL.createObjectURL(response.data as Blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = suggestedName ?? "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export const homeworkApi = {
  create: (subjectId: string, classroomId: string, title: string, description: string, dueDate: string) =>
    api.post<HomeworkDto>("/homework", { subjectId, classroomId, title, description, dueDate }).then((r) => r.data),

  addAttachment: (homeworkId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post(`/homework/${homeworkId}/attachments`, form);
  },

  forTeacher: () => api.get<HomeworkDto[]>("/homework/teacher").then((r) => r.data),
  forStudent: () => api.get<HomeworkDto[]>("/homework/me").then((r) => r.data),
  submissions: (homeworkId: string) => api.get<SubmissionDto[]>(`/homework/${homeworkId}/submissions`).then((r) => r.data),

  submit: (homeworkId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<SubmissionDto>(`/homework/${homeworkId}/submit`, form).then((r) => r.data);
  },

  grade: (submissionId: string, grade: number, feedback: string) =>
    api.post<SubmissionDto>(`/homework/submissions/${submissionId}/grade`, { grade, feedback }).then((r) => r.data),

  attachmentPath: (id: string) => `/homework/attachments/${id}/download`,
  submissionPath: (id: string) => `/homework/submissions/${id}/download`,
};

export const resourcesApi = {
  upload: (subjectId: string, title: string, type: ResourceType, file: File) => {
    const form = new FormData();
    form.append("subjectId", subjectId);
    form.append("title", title);
    form.append("type", type);
    form.append("file", file);
    return api.post<ResourceDto>("/resources", form).then((r) => r.data);
  },
  listAll: () => api.get<ResourceDto[]>("/resources").then((r) => r.data),
  listForStudent: () => api.get<ResourceDto[]>("/resources/me").then((r) => r.data),
  toggleBookmark: (id: string) => api.post(`/resources/${id}/bookmark`),
  remove: (id: string) => api.delete(`/resources/${id}`),
  downloadPath: (id: string) => `/resources/${id}/download`,
};

export const quizzesApi = {
  create: (data: {
    subjectId: string;
    classroomId: string;
    title: string;
    timeLimitMinutes?: number;
    questions: { questionText: string; options: string[]; correctOptionIndex: number }[];
  }) => api.post<QuizSummaryDto>("/quizzes", data).then((r) => r.data),

  forTeacher: () => api.get<QuizSummaryDto[]>("/quizzes/teacher").then((r) => r.data),
  forStudent: () => api.get<QuizSummaryDto[]>("/quizzes/me").then((r) => r.data),
  getForAttempt: (id: string) => api.get<QuizDetailDto>(`/quizzes/${id}/attempt`).then((r) => r.data),
  submit: (id: string, answers: { questionId: string; selectedOptionIndex: number | null }[]) =>
    api.post<QuizResultDto>(`/quizzes/${id}/attempt`, { answers }).then((r) => r.data),
  getResult: (id: string) => api.get<QuizResultDto>(`/quizzes/${id}/result`).then((r) => r.data),
};
