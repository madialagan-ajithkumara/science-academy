import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, FileText, BookOpen, QrCode, HelpCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { classroomsApi, subjectsApi } from "../../lib/adminApi";
import { attendanceApi } from "../../lib/attendanceApi";
import type { ClassroomDto, SubjectDto } from "../../types/admin";
import type { AttendanceRosterEntry, AttendanceStatus, QrSessionDto } from "../../types/attendance";

const navItems = [
  { label: "Overview", to: "/teacher", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/teacher/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/teacher/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/teacher/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Exams", to: "/teacher/exams", icon: <FileText size={18} /> },
  { label: "Resources", to: "/teacher/resources", icon: <BookOpen size={18} /> },
];

const STATUS_OPTIONS: AttendanceStatus[] = ["PRESENT", "ABSENT", "LATE"];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function TeacherAttendancePage() {
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [classroomId, setClassroomId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState(todayIso());
  const [roster, setRoster] = useState<AttendanceRosterEntry[]>([]);
  const [pending, setPending] = useState<Record<string, AttendanceStatus>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrSession, setQrSession] = useState<QrSessionDto | null>(null);

  useEffect(() => {
    Promise.all([classroomsApi.list(), subjectsApi.list()]).then(([c, s]) => {
      setClassrooms(c);
      setSubjects(s);
      if (c.length) setClassroomId(c[0].id);
      if (s.length) setSubjectId(s[0].id);
    });
  }, []);

  async function loadRoster() {
    if (!classroomId || !subjectId || !date) return;
    setLoading(true);
    setError(null);
    setQrSession(null);
    try {
      const data = await attendanceApi.roster(classroomId, subjectId, date);
      setRoster(data);
      const initial: Record<string, AttendanceStatus> = {};
      data.forEach((r) => {
        if (r.status) initial[r.studentId] = r.status;
      });
      setPending(initial);
    } catch {
      setError("Failed to load roster. Check the classroom has students enrolled in this subject.");
      setRoster([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classroomId, subjectId, date]);

  function setStatus(studentId: string, status: AttendanceStatus) {
    setPending((p) => ({ ...p, [studentId]: status }));
  }

  function markAllPresent() {
    const next: Record<string, AttendanceStatus> = {};
    roster.forEach((r) => (next[r.studentId] = "PRESENT"));
    setPending(next);
  }

  async function submit() {
    const entries = roster
      .filter((r) => pending[r.studentId])
      .map((r) => ({ studentId: r.studentId, status: pending[r.studentId] }));
    if (entries.length === 0) return;

    setSaving(true);
    try {
      await attendanceApi.mark(classroomId, subjectId, date, entries);
      loadRoster();
    } catch {
      setError("Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  }

  async function generateQr() {
    const session = await attendanceApi.createQrSession(classroomId, subjectId, date);
    setQrSession(session);
  }

  return (
    <PortalLayout title="Teacher Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Attendance</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <select value={classroomId} onChange={(e) => setClassroomId(e.target.value)} className="input max-w-[220px]">
          {classrooms.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="input max-w-[220px]">
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input max-w-[180px]" />
        <button onClick={generateQr} className="flex items-center gap-1 rounded-lg border border-royal-blue text-royal-blue text-sm px-3 py-2">
          <QrCode size={16} /> Generate QR
        </button>
      </div>

      {qrSession && (
        <div className="mb-4 rounded-xl border border-royal-blue/30 bg-royal-blue/5 p-4 text-sm">
          <p className="font-medium mb-1">QR check-in code (valid 15 minutes)</p>
          <p className="text-xs text-slate-500 mb-2">
            Students enter this code on their Attendance page to check in.
          </p>
          <code className="block break-all rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
            {qrSession.token}
          </code>
        </div>
      )}

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm text-slate-500">{roster.length} student(s) enrolled</span>
          <button onClick={markAllPresent} className="text-xs text-royal-blue hover:underline">
            Mark all present
          </button>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>}
            {!loading && roster.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-400">No students found for this classroom/subject.</td></tr>
            )}
            {roster.map((r) => (
              <tr key={r.studentId} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-mono text-xs">{r.studentCode}</td>
                <td className="px-4 py-3 font-medium">{r.studentName}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setStatus(r.studentId, opt)}
                        className={`text-xs px-2 py-1 rounded-full border ${
                          pending[r.studentId] === opt
                            ? opt === "PRESENT"
                              ? "bg-success-green text-white border-success-green"
                              : opt === "LATE"
                              ? "bg-warning-orange text-white border-warning-orange"
                              : "bg-error-red text-white border-error-red"
                            : "border-slate-300 dark:border-slate-700"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {roster.length > 0 && (
        <button
          onClick={submit}
          disabled={saving}
          className="mt-4 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium px-4 py-2.5 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save attendance"}
        </button>
      )}
    </PortalLayout>
  );
}
