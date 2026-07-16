import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, FileText, BookOpen, HelpCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { homeworkApi, quizzesApi } from "../../lib/learningApi";

const navItems = [
  { label: "Overview", to: "/teacher", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/teacher/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/teacher/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/teacher/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Exams", to: "/teacher/exams", icon: <FileText size={18} /> },
  { label: "Resources", to: "/teacher/resources", icon: <BookOpen size={18} /> },
];

export default function TeacherDashboard() {
  const [homeworkCount, setHomeworkCount] = useState<number | null>(null);
  const [quizCount, setQuizCount] = useState<number | null>(null);

  useEffect(() => {
    homeworkApi.forTeacher().then((h) => setHomeworkCount(h.length)).catch(() => setHomeworkCount(null));
    quizzesApi.forTeacher().then((q) => setQuizCount(q.length)).catch(() => setQuizCount(null));
  }, []);

  return (
    <PortalLayout title="Teacher Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-1">Today's Overview</h1>
      <p className="text-sm text-slate-500 mb-6">
        Attendance, homework, and quizzes are live (Phases 3 & 5). Exam tools activate in Phase 6.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Homework Assigned" value={homeworkCount ?? "—"} />
        <StatCard label="Quizzes Created" value={quizCount ?? "—"} />
        <StatCard label="Pending Homework Reviews" value="—" accent="orange" hint="Open a homework item to see submissions" />
        <StatCard label="Upcoming Exams" value="—" hint="Connect Phase 6 API" />
      </div>
    </PortalLayout>
  );
}
