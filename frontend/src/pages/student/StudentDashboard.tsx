import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { attendanceApi } from "../../lib/attendanceApi";
import { invoicesApi } from "../../lib/feesApi";
import type { AttendanceSummaryDto } from "../../types/attendance";

const navItems = [
  { label: "Overview", to: "/student", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/student/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/student/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/student/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Resources", to: "/student/resources", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/student/payments", icon: <CreditCard size={18} /> },
  { label: "Leaderboard", to: "/student/leaderboard", icon: <Trophy size={18} /> },
  { label: "AI Assistant", to: "/student/ai-assistant", icon: <Sparkles size={18} /> },
];

export default function StudentDashboard() {
  const [attendance, setAttendance] = useState<AttendanceSummaryDto | null>(null);
  const [outstanding, setOutstanding] = useState<number | null>(null);

  useEffect(() => {
    attendanceApi.mySummary().then(setAttendance).catch(() => setAttendance(null));
    invoicesApi
      .myInvoices()
      .then((invs) => setOutstanding(invs.filter((i) => i.status === "PENDING").reduce((s, i) => s + i.balance, 0)))
      .catch(() => setOutstanding(null));
  }, []);

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-1">My Academic Overview</h1>
      <p className="text-sm text-slate-500 mb-6">
        Attendance % and payment balance are live (Phases 3 & 4). Homework and exam results
        populate once Phases 5 and 6 ship.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Attendance %"
          value={attendance ? `${attendance.attendancePercentage}%` : "—"}
          accent={attendance?.belowThresholdAlert ? "red" : "green"}
        />
        <StatCard label="Outstanding Balance" value={outstanding !== null ? `Rs. ${outstanding.toLocaleString()}` : "—"} accent={outstanding ? "red" : "green"} />
        <StatCard label="Upcoming Exams" value="—" />
        <StatCard label="Subject Performance" value="—" />
      </div>
    </PortalLayout>
  );
}
