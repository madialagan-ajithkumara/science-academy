export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export interface AttendanceRosterEntry {
  studentId: string;
  studentCode: string;
  studentName: string;
  status: AttendanceStatus | null;
}

export interface AttendanceRecordDto {
  id: string;
  studentId: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  sessionDate: string;
  status: AttendanceStatus;
  method: "MANUAL" | "QR";
}

export interface AttendanceSummaryDto {
  studentId: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  totalSessions: number;
  attendancePercentage: number;
  currentConsecutiveAbsences: number;
  belowThresholdAlert: boolean;
  consecutiveAbsenceAlert: boolean;
}

export interface TodayOverviewDto {
  date: string;
  present: number;
  absent: number;
  late: number;
  totalMarked: number;
}

export interface QrSessionDto {
  token: string;
  expiresAt: string;
}
