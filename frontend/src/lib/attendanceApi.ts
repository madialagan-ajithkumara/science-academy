import { api } from "./api";
import type {
  AttendanceRecordDto,
  AttendanceRosterEntry,
  AttendanceStatus,
  AttendanceSummaryDto,
  QrSessionDto,
  TodayOverviewDto,
} from "../types/attendance";
import type { ParentDto } from "../types/admin";

export const attendanceApi = {
  roster: (classroomId: string, subjectId: string, date: string) =>
    api
      .get<AttendanceRosterEntry[]>("/attendance/roster", { params: { classroomId, subjectId, date } })
      .then((r) => r.data),

  mark: (classroomId: string, subjectId: string, sessionDate: string, entries: { studentId: string; status: AttendanceStatus }[]) =>
    api.post<AttendanceRecordDto[]>("/attendance/mark", { classroomId, subjectId, sessionDate, entries }).then((r) => r.data),

  mySummary: () => api.get<AttendanceSummaryDto>("/attendance/summary/me").then((r) => r.data),
  myHistory: () => api.get<AttendanceRecordDto[]>("/attendance/history/me").then((r) => r.data),

  studentSummary: (studentId: string) =>
    api.get<AttendanceSummaryDto>(`/attendance/summary/${studentId}`).then((r) => r.data),
  studentHistory: (studentId: string) =>
    api.get<AttendanceRecordDto[]>(`/attendance/history/${studentId}`).then((r) => r.data),

  todayOverview: () => api.get<TodayOverviewDto>("/attendance/today-overview").then((r) => r.data),

  createQrSession: (classroomId: string, subjectId: string, sessionDate: string) =>
    api.post<QrSessionDto>("/attendance/qr/sessions", { classroomId, subjectId, sessionDate }).then((r) => r.data),
  checkIn: (token: string) => api.post("/attendance/qr/check-in", { token }),
};

export const meApi = {
  parentProfile: () => api.get<ParentDto>("/parents/me").then((r) => r.data),
};
