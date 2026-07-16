import { api } from "./api";
import type {
  ClassroomDto,
  ClassroomFormValues,
  ParentDto,
  ParentFormValues,
  StudentDto,
  StudentFormValues,
  SubjectDto,
  SubjectFormValues,
  TeacherDto,
  TeacherFormValues,
} from "../types/admin";

export const subjectsApi = {
  list: () => api.get<SubjectDto[]>("/subjects").then((r) => r.data),
  create: (data: SubjectFormValues) => api.post<SubjectDto>("/subjects", data).then((r) => r.data),
  update: (id: string, data: SubjectFormValues) =>
    api.put<SubjectDto>(`/subjects/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/subjects/${id}`),
};

export const classroomsApi = {
  list: () => api.get<ClassroomDto[]>("/classrooms").then((r) => r.data),
  create: (data: ClassroomFormValues) => api.post<ClassroomDto>("/classrooms", data).then((r) => r.data),
  update: (id: string, data: ClassroomFormValues) =>
    api.put<ClassroomDto>(`/classrooms/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/classrooms/${id}`),
};

export const teachersApi = {
  list: () => api.get<TeacherDto[]>("/teachers").then((r) => r.data),
  create: (data: TeacherFormValues) => api.post<TeacherDto>("/teachers", data).then((r) => r.data),
  update: (id: string, data: TeacherFormValues) =>
    api.put<TeacherDto>(`/teachers/${id}`, data).then((r) => r.data),
  disable: (id: string) => api.post(`/teachers/${id}/disable`),
  enable: (id: string) => api.post(`/teachers/${id}/enable`),
  remove: (id: string) => api.delete(`/teachers/${id}`),
};

export const studentsApi = {
  list: () => api.get<StudentDto[]>("/students").then((r) => r.data),
  create: (data: StudentFormValues) => api.post<StudentDto>("/students", data).then((r) => r.data),
  update: (id: string, data: StudentFormValues) =>
    api.put<StudentDto>(`/students/${id}`, data).then((r) => r.data),
  setStatus: (id: string, academicStatus: string) =>
    api.patch<StudentDto>(`/students/${id}/status`, { academicStatus }).then((r) => r.data),
  remove: (id: string) => api.delete(`/students/${id}`),
};

export const parentsApi = {
  list: () => api.get<ParentDto[]>("/parents").then((r) => r.data),
  create: (data: ParentFormValues) => api.post<ParentDto>("/parents", data).then((r) => r.data),
  update: (id: string, data: ParentFormValues) =>
    api.put<ParentDto>(`/parents/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/parents/${id}`),
};
