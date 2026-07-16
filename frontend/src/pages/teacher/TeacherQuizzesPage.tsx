import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, FileText, BookOpen, Plus, Trash2, HelpCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { classroomsApi, subjectsApi } from "../../lib/adminApi";
import { quizzesApi } from "../../lib/learningApi";
import type { ClassroomDto, SubjectDto } from "../../types/admin";
import type { QuizQuestionDraft, QuizSummaryDto } from "../../types/learning";

const navItems = [
  { label: "Overview", to: "/teacher", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/teacher/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/teacher/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/teacher/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Exams", to: "/teacher/exams", icon: <FileText size={18} /> },
  { label: "Resources", to: "/teacher/resources", icon: <BookOpen size={18} /> },
];

function emptyQuestion(): QuizQuestionDraft {
  return { questionText: "", options: ["", ""], correctOptionIndex: 0 };
}

export default function TeacherQuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizSummaryDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classroomId, setClassroomId] = useState("");
  const [timeLimit, setTimeLimit] = useState<number | undefined>(undefined);
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>([emptyQuestion()]);

  async function loadAll() {
    const [q, s, c] = await Promise.all([quizzesApi.forTeacher(), subjectsApi.list(), classroomsApi.list()]);
    setQuizzes(q);
    setSubjects(s);
    setClassrooms(c);
    if (s.length) setSubjectId((v) => v || s[0].id);
    if (c.length) setClassroomId((v) => v || c[0].id);
  }

  useEffect(() => {
    loadAll();
  }, []);

  function updateQuestion(index: number, patch: Partial<QuizQuestionDraft>) {
    setQuestions((qs) => qs.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    setQuestions((qs) =>
      qs.map((q, i) => (i === qIndex ? { ...q, options: q.options.map((o, j) => (j === oIndex ? value : o)) } : q))
    );
  }

  function addOption(qIndex: number) {
    setQuestions((qs) => qs.map((q, i) => (i === qIndex ? { ...q, options: [...q.options, ""] } : q)));
  }

  function addQuestion() {
    setQuestions((qs) => [...qs, emptyQuestion()]);
  }

  function removeQuestion(index: number) {
    setQuestions((qs) => qs.filter((_, i) => i !== index));
  }

  function resetForm() {
    setTitle("");
    setTimeLimit(undefined);
    setQuestions([emptyQuestion()]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const cleaned = questions
      .map((q) => ({ ...q, options: q.options.map((o) => o.trim()).filter(Boolean) }))
      .filter((q) => q.questionText.trim() && q.options.length >= 2);
    if (cleaned.length === 0) return;

    await quizzesApi.create({ subjectId, classroomId, title, timeLimitMinutes: timeLimit, questions: cleaned });
    setModalOpen(false);
    resetForm();
    loadAll();
  }

  return (
    <PortalLayout title="Teacher Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Quizzes</h1>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Create quiz
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Questions</th>
              <th className="px-4 py-3">Time limit</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No quizzes yet.</td></tr>
            )}
            {quizzes.map((q) => (
              <tr key={q.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{q.title}</td>
                <td className="px-4 py-3 text-slate-500">{q.subjectName}</td>
                <td className="px-4 py-3">{q.questionCount}</td>
                <td className="px-4 py-3">{q.timeLimitMinutes ? `${q.timeLimitMinutes} min` : "Untimed"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title="Create quiz" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Title">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
          </Field>
          <div className="grid grid-cols-3 gap-3">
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
            <Field label="Time limit (min)">
              <input type="number" min={1} value={timeLimit ?? ""} onChange={(e) => setTimeLimit(e.target.value ? Number(e.target.value) : undefined)} className="input" />
            </Field>
          </div>

          <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
            {questions.map((q, qi) => (
              <div key={qi} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500">Question {qi + 1}</p>
                  {questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(qi)} className="text-error-red"><Trash2 size={14} /></button>
                  )}
                </div>
                <input
                  required
                  placeholder="Question text"
                  value={q.questionText}
                  onChange={(e) => updateQuestion(qi, { questionText: e.target.value })}
                  className="input"
                />
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={q.correctOptionIndex === oi}
                      onChange={() => updateQuestion(qi, { correctOptionIndex: oi })}
                    />
                    <input
                      required
                      placeholder={`Option ${oi + 1}`}
                      value={opt}
                      onChange={(e) => updateOption(qi, oi, e.target.value)}
                      className="input"
                    />
                  </div>
                ))}
                <button type="button" onClick={() => addOption(qi)} className="text-xs text-royal-blue hover:underline">
                  + Add option
                </button>
              </div>
            ))}
          </div>

          <button type="button" onClick={addQuestion} className="text-sm text-royal-blue hover:underline">
            + Add question
          </button>

          <div className="pt-2">
            <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">
              Create quiz
            </button>
          </div>
        </form>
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
