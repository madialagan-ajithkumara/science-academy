import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, FileText, BookOpen, Plus, Paperclip, HelpCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { classroomsApi, subjectsApi } from "../../lib/adminApi";
import { homeworkApi, triggerAuthenticatedDownload } from "../../lib/learningApi";
import type { ClassroomDto, SubjectDto } from "../../types/admin";
import type { HomeworkDto, SubmissionDto } from "../../types/learning";

const navItems = [
  { label: "Overview", to: "/teacher", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/teacher/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/teacher/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/teacher/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Exams", to: "/teacher/exams", icon: <FileText size={18} /> },
  { label: "Resources", to: "/teacher/resources", icon: <BookOpen size={18} /> },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function TeacherHomeworkPage() {
  const [homework, setHomework] = useState<HomeworkDto[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(todayIso());
  const [subjectId, setSubjectId] = useState("");
  const [classroomId, setClassroomId] = useState("");
  const [attachFile, setAttachFile] = useState<File | null>(null);

  const [submissionsOpen, setSubmissionsOpen] = useState(false);
  const [activeHomework, setActiveHomework] = useState<HomeworkDto | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionDto[]>([]);
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { grade: string; feedback: string }>>({});

  async function loadAll() {
    const [hw, c, s] = await Promise.all([homeworkApi.forTeacher(), classroomsApi.list(), subjectsApi.list()]);
    setHomework(hw);
    setClassrooms(c);
    setSubjects(s);
    if (c.length) setClassroomId((v) => v || c[0].id);
    if (s.length) setSubjectId((v) => v || s[0].id);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function submitHomework(e: FormEvent) {
    e.preventDefault();
    const created = await homeworkApi.create(subjectId, classroomId, title, description, dueDate);
    if (attachFile) await homeworkApi.addAttachment(created.id, attachFile);
    setCreateOpen(false);
    setTitle("");
    setDescription("");
    setAttachFile(null);
    loadAll();
  }

  async function openSubmissions(hw: HomeworkDto) {
    setActiveHomework(hw);
    const subs = await homeworkApi.submissions(hw.id);
    setSubmissions(subs);
    const drafts: Record<string, { grade: string; feedback: string }> = {};
    subs.forEach((s) => (drafts[s.id] = { grade: s.grade?.toString() ?? "", feedback: s.feedback ?? "" }));
    setGradeDrafts(drafts);
    setSubmissionsOpen(true);
  }

  async function saveGrade(submissionId: string) {
    const draft = gradeDrafts[submissionId];
    if (!draft || draft.grade === "") return;
    await homeworkApi.grade(submissionId, Number(draft.grade), draft.feedback);
    if (activeHomework) openSubmissions(activeHomework);
  }

  return (
    <PortalLayout title="Teacher Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Homework</h1>
        <button onClick={() => setCreateOpen(true)} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Create homework
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Subject / Classroom</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {homework.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No homework created yet.</td></tr>
            )}
            {homework.map((hw) => (
              <tr key={hw.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{hw.title}</td>
                <td className="px-4 py-3 text-slate-500">{hw.subjectName} · {hw.classroomName}</td>
                <td className="px-4 py-3">{hw.dueDate}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openSubmissions(hw)} className="text-xs text-royal-blue hover:underline">
                    View submissions
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title="Create homework" open={createOpen} onClose={() => setCreateOpen(false)}>
        <form onSubmit={submitHomework} className="space-y-3">
          <Field label="Title">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
          </Field>
          <Field label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input" rows={3} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Subject">
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="input">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Classroom">
              <select value={classroomId} onChange={(e) => setClassroomId(e.target.value)} className="input">
                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Due date">
            <input required type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input" />
          </Field>
          <Field label="Attachment (PDF/video, optional)">
            <input type="file" onChange={(e) => setAttachFile(e.target.files?.[0] ?? null)} className="text-sm" />
          </Field>
          <div className="pt-2">
            <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">Save</button>
          </div>
        </form>
      </Modal>

      <Modal title={activeHomework ? `Submissions — ${activeHomework.title}` : "Submissions"} open={submissionsOpen} onClose={() => setSubmissionsOpen(false)}>
        {activeHomework?.attachments.length ? (
          <div className="mb-4 space-y-1">
            {activeHomework.attachments.map((a) => (
              <button
                key={a.id}
                onClick={() => triggerAuthenticatedDownload(homeworkApi.attachmentPath(a.id), a.fileName)}
                className="flex items-center gap-1 text-xs text-royal-blue hover:underline"
              >
                <Paperclip size={12} /> {a.fileName}
              </button>
            ))}
          </div>
        ) : null}
        <div className="space-y-4 max-h-[50vh] overflow-y-auto">
          {submissions.length === 0 && <p className="text-sm text-slate-400">No submissions yet.</p>}
          {submissions.map((s) => (
            <div key={s.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-medium">{s.studentName}</p>
                  <p className="text-xs text-slate-400">{s.status} · submitted {new Date(s.submittedAt).toLocaleString()}</p>
                </div>
                <button
                  onClick={() => triggerAuthenticatedDownload(homeworkApi.submissionPath(s.id), s.fileName)}
                  className="text-xs text-royal-blue hover:underline"
                >
                  Download
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Grade"
                  value={gradeDrafts[s.id]?.grade ?? ""}
                  onChange={(e) => setGradeDrafts({ ...gradeDrafts, [s.id]: { ...gradeDrafts[s.id], grade: e.target.value } })}
                  className="input w-24"
                />
                <input
                  placeholder="Feedback"
                  value={gradeDrafts[s.id]?.feedback ?? ""}
                  onChange={(e) => setGradeDrafts({ ...gradeDrafts, [s.id]: { ...gradeDrafts[s.id], feedback: e.target.value } })}
                  className="input flex-1"
                />
                <button onClick={() => saveGrade(s.id)} className="rounded-lg bg-royal-blue text-white text-xs px-3">Save</button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </PortalLayout>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
      {children}
    </div>
  );
}
