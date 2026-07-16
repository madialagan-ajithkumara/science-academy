import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, CreditCard, GraduationCap, Bell } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { attendanceApi, meApi } from "../../lib/attendanceApi";
import type { ParentDto } from "../../types/admin";
import type { AttendanceRecordDto, AttendanceSummaryDto } from "../../types/attendance";

const navItems = [
  { label: "Overview", to: "/parent", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/parent/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Payments", to: "/parent/payments", icon: <CreditCard size={18} /> },
  { label: "Academics", to: "/parent/academics", icon: <GraduationCap size={18} /> },
  { label: "Notifications", to: "/parent/notifications", icon: <Bell size={18} /> },
];

export default function ParentAttendancePage() {
  const [profile, setProfile] = useState<ParentDto | null>(null);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [summary, setSummary] = useState<AttendanceSummaryDto | null>(null);
  const [history, setHistory] = useState<AttendanceRecordDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    meApi.parentProfile().then((p) => {
      setProfile(p);
      if (p.children.length) setSelectedChild(p.children[0].id);
    }).catch(() => setError("Failed to load your profile."));
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    Promise.all([attendanceApi.studentSummary(selectedChild), attendanceApi.studentHistory(selectedChild)]).then(
      ([s, h]) => {
        setSummary(s);
        setHistory(h);
      }
    );
  }, [selectedChild]);

  return (
    <PortalLayout title="Parent Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Attendance</h1>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      {profile && profile.children.length === 0 && (
        <p className="text-sm text-slate-500">No students are linked to your account yet. Contact the academy admin.</p>
      )}

      {profile && profile.children.length > 0 && (
        <>
          <select value={selectedChild ?? ""} onChange={(e) => setSelectedChild(e.target.value)} className="input max-w-xs mb-4">
            {profile.children.map((c) => (
              <option key={c.id} value={c.id}>{c.fullName} ({c.studentCode})</option>
            ))}
          </select>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Attendance %"
              value={summary ? `${summary.attendancePercentage}%` : "—"}
              accent={summary?.belowThresholdAlert ? "red" : "green"}
            />
            <StatCard label="Present" value={summary?.presentCount ?? "—"} accent="green" />
            <StatCard label="Absent" value={summary?.absentCount ?? "—"} accent="red" />
            <StatCard label="Late" value={summary?.lateCount ?? "—"} accent="orange" />
          </div>

          {summary?.consecutiveAbsenceAlert && (
            <div className="mb-6 rounded-lg border border-error-red/30 bg-error-red/5 px-4 py-3 text-sm text-error-red">
              {summary.currentConsecutiveAbsences} consecutive absences recorded.
            </div>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 && (
                  <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-400">No attendance recorded yet.</td></tr>
                )}
                {history.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3">{r.sessionDate}</td>
                    <td className="px-4 py-3">{r.subjectName}</td>
                    <td className="px-4 py-3">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </PortalLayout>
  );
}
