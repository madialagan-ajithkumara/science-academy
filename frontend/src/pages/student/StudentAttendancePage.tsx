import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { attendanceApi } from "../../lib/attendanceApi";
import type { AttendanceRecordDto, AttendanceSummaryDto } from "../../types/attendance";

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

export default function StudentAttendancePage() {
  const [summary, setSummary] = useState<AttendanceSummaryDto | null>(null);
  const [history, setHistory] = useState<AttendanceRecordDto[]>([]);
  const [token, setToken] = useState("");
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);

  async function load() {
    const [s, h] = await Promise.all([attendanceApi.mySummary(), attendanceApi.myHistory()]);
    setSummary(s);
    setHistory(h);
  }

  useEffect(() => {
    load();
  }, []);

  async function checkIn(e: FormEvent) {
    e.preventDefault();
    setCheckInMessage(null);
    try {
      await attendanceApi.checkIn(token.trim());
      setCheckInMessage("Checked in successfully.");
      setToken("");
      load();
    } catch {
      setCheckInMessage("That code is invalid or has expired.");
    }
  }

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">My Attendance</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Attendance %"
          value={summary ? `${summary.attendancePercentage}%` : "—"}
          accent={summary?.belowThresholdAlert ? "red" : "green"}
          hint={summary?.belowThresholdAlert ? "Below 75% threshold" : undefined}
        />
        <StatCard label="Present" value={summary?.presentCount ?? "—"} accent="green" />
        <StatCard label="Absent" value={summary?.absentCount ?? "—"} accent="red" />
        <StatCard label="Late" value={summary?.lateCount ?? "—"} accent="orange" />
      </div>

      {summary?.consecutiveAbsenceAlert && (
        <div className="mb-6 rounded-lg border border-error-red/30 bg-error-red/5 px-4 py-3 text-sm text-error-red">
          You have {summary.currentConsecutiveAbsences} consecutive absences. Please contact your academy.
        </div>
      )}

      <div className="mb-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <p className="text-sm font-medium mb-2">QR check-in</p>
        <form onSubmit={checkIn} className="flex gap-2">
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste the code your teacher shared"
            className="input"
            required
          />
          <button type="submit" className="rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-4 py-2">
            Check in
          </button>
        </form>
        {checkInMessage && <p className="mt-2 text-xs text-slate-500">{checkInMessage}</p>}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Method</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No attendance recorded yet.</td></tr>
            )}
            {history.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3">{r.sessionDate}</td>
                <td className="px-4 py-3">{r.subjectName}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3 text-slate-500">{r.method}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalLayout>
  );
}
