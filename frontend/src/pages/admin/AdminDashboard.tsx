import { useEffect, useState } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, UserRound } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { classroomsApi, studentsApi, teachersApi } from "../../lib/adminApi";
import { attendanceApi } from "../../lib/attendanceApi";
import type { TodayOverviewDto } from "../../types/attendance";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Parents", to: "/admin/parents", icon: <UserRound size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

export default function AdminDashboard() {
  const [studentCount, setStudentCount] = useState<number | null>(null);
  const [teacherCount, setTeacherCount] = useState<number | null>(null);
  const [classroomCount, setClassroomCount] = useState<number | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<TodayOverviewDto | null>(null);

  useEffect(() => {
    studentsApi.list().then((s) => setStudentCount(s.length)).catch(() => setStudentCount(null));
    teachersApi.list().then((t) => setTeacherCount(t.length)).catch(() => setTeacherCount(null));
    classroomsApi.list().then((c) => setClassroomCount(c.length)).catch(() => setClassroomCount(null));
    attendanceApi.todayOverview().then(setTodayAttendance).catch(() => setTodayAttendance(null));
  }, []);

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-1">Academy Overview</h1>
      <p className="text-sm text-slate-500 mb-6">
        Student, teacher, classroom, and attendance data are live (Phases 2 & 3). Revenue, exam,
        and risk KPIs populate once Phases 4, 6, and 7 ship.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={studentCount ?? "—"} />
        <StatCard label="Total Teachers" value={teacherCount ?? "—"} />
        <StatCard
          label="Today's Attendance"
          value={todayAttendance ? `${todayAttendance.present + todayAttendance.late}/${todayAttendance.totalMarked}` : "—"}
          hint={todayAttendance ? `${todayAttendance.absent} absent` : "No sessions marked yet today"}
          accent="green"
        />
        <StatCard label="Monthly Revenue" value="—" hint="Connect Phase 4 API" accent="orange" />
        <StatCard label="Pending Payments" value="—" hint="Connect Phase 4 API" accent="red" />
        <StatCard label="Upcoming Exams" value="—" hint="Connect Phase 6 API" />
        <StatCard label="Active Classes" value={classroomCount ?? "—"} />
        <StatCard label="At-Risk Students" value="—" hint="Connect Phase 7 API" accent="red" />
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
        Use the sidebar to manage Students, Teachers, Parents, Subjects, and Classrooms. Payment
        tracking and analytics land in later phases.
      </div>
    </PortalLayout>
  );
}
