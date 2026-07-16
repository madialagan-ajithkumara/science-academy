import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, Paperclip, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { homeworkApi, triggerAuthenticatedDownload } from "../../lib/learningApi";
import type { HomeworkDto } from "../../types/learning";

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

export default function StudentHomeworkPage() {
  const [homework, setHomework] = useState<HomeworkDto[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);

  async function load() {
    setHomework(await homeworkApi.forStudent());
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(hwId: string, file: File) {
    setUploading(hwId);
    try {
      await homeworkApi.submit(hwId, file);
      load();
    } finally {
      setUploading(null);
    }
  }

  const statusBadge = (status?: string | null) => {
    if (!status) return null;
    const color =
      status === "GRADED" ? "bg-success-green/10 text-success-green" : status === "LATE" ? "bg-error-red/10 text-error-red" : "bg-warning-orange/10 text-warning-orange";
    return <span className={`text-xs px-2 py-0.5 rounded-full ${color}`}>{status}</span>;
  };

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Homework</h1>

      <div className="space-y-4">
        {homework.length === 0 && <p className="text-sm text-slate-400">No homework assigned yet.</p>}
        {homework.map((hw) => (
          <div key={hw.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-start justify-between mb-1">
              <div>
                <p className="font-medium">{hw.title}</p>
                <p className="text-xs text-slate-400">{hw.subjectName} · Due {hw.dueDate}</p>
              </div>
              {statusBadge(hw.mySubmission?.status)}
            </div>
            {hw.description && <p className="text-sm text-slate-500 mb-2">{hw.description}</p>}

            {hw.attachments.length > 0 && (
              <div className="mb-2 space-y-1">
                {hw.attachments.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => triggerAuthenticatedDownload(homeworkApi.attachmentPath(a.id), a.fileName)}
                    className="flex items-center gap-1 text-xs text-royal-blue hover:underline"
                  >
                    <Paperclip size={12} /> {a.fileName}
                  </button>
                ))}
              </div>
            )}

            {hw.mySubmission ? (
              <div className="text-sm">
                <p className="text-slate-500">Submitted: {hw.mySubmission.fileName}</p>
                {hw.mySubmission.grade != null && (
                  <p className="mt-1 text-success-green">
                    Grade: {hw.mySubmission.grade}
                    {hw.mySubmission.feedback && ` — ${hw.mySubmission.feedback}`}
                  </p>
                )}
              </div>
            ) : (
              <label className="inline-block text-sm text-royal-blue hover:underline cursor-pointer">
                {uploading === hw.id ? "Uploading..." : "Submit homework"}
                <input
                  type="file"
                  className="hidden"
                  disabled={uploading === hw.id}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) submit(hw.id, file);
                  }}
                />
              </label>
            )}
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
