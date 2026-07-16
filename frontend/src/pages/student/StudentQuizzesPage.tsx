import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { quizzesApi } from "../../lib/learningApi";
import type { QuizDetailDto, QuizResultDto, QuizSummaryDto } from "../../types/learning";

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

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizSummaryDto[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizDetailDto | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResultDto | null>(null);

  async function load() {
    setQuizzes(await quizzesApi.forStudent());
  }

  useEffect(() => {
    load();
  }, []);

  async function startQuiz(id: string) {
    const detail = await quizzesApi.getForAttempt(id);
    setActiveQuiz(detail);
    setAnswers({});
    setResult(null);
  }

  async function viewResult(id: string) {
    const r = await quizzesApi.getResult(id);
    setResult(r);
    setActiveQuiz(null);
  }

  async function submitQuiz() {
    if (!activeQuiz) return;
    const payload = activeQuiz.questions.map((q) => ({
      questionId: q.id,
      selectedOptionIndex: answers[q.id] ?? null,
    }));
    const r = await quizzesApi.submit(activeQuiz.id, payload);
    setResult(r);
    setActiveQuiz(null);
    load();
  }

  if (activeQuiz) {
    return (
      <PortalLayout title="Student Portal" navItems={navItems}>
        <h1 className="text-xl font-semibold mb-1">{activeQuiz.title}</h1>
        {activeQuiz.timeLimitMinutes && (
          <p className="text-sm text-warning-orange mb-4">Time limit: {activeQuiz.timeLimitMinutes} minutes</p>
        )}
        <div className="space-y-4">
          {activeQuiz.questions.map((q, qi) => (
            <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="font-medium text-sm mb-2">{qi + 1}. {q.questionText}</p>
              <div className="space-y-1">
                {q.options.map((opt, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === oi}
                      onChange={() => setAnswers({ ...answers, [q.id]: oi })}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={submitQuiz} className="rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium px-4 py-2.5">
            Submit quiz
          </button>
          <button onClick={() => setActiveQuiz(null)} className="rounded-lg border border-slate-300 dark:border-slate-700 text-sm px-4 py-2.5">
            Cancel
          </button>
        </div>
      </PortalLayout>
    );
  }

  if (result) {
    return (
      <PortalLayout title="Student Portal" navItems={navItems}>
        <h1 className="text-xl font-semibold mb-1">Quiz result</h1>
        <p className="text-lg font-semibold text-royal-blue mb-4">{result.score} / {result.totalQuestions}</p>
        <div className="space-y-3">
          {result.answers.map((a, i) => (
            <div key={a.questionId} className={`rounded-xl border p-4 ${a.correct ? "border-success-green/30 bg-success-green/5" : "border-error-red/30 bg-error-red/5"}`}>
              <p className="font-medium text-sm mb-2">{i + 1}. {a.questionText}</p>
              <div className="text-sm space-y-1">
                {a.options.map((opt, oi) => (
                  <p
                    key={oi}
                    className={
                      oi === a.correctOptionIndex
                        ? "text-success-green font-medium"
                        : oi === a.selectedOptionIndex
                        ? "text-error-red"
                        : "text-slate-500"
                    }
                  >
                    {opt}
                    {oi === a.correctOptionIndex && " (correct)"}
                    {oi === a.selectedOptionIndex && oi !== a.correctOptionIndex && " (your answer)"}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setResult(null)} className="mt-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm px-4 py-2.5">
          Back to quizzes
        </button>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Quizzes</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.length === 0 && <p className="text-sm text-slate-400">No quizzes available yet.</p>}
        {quizzes.map((q) => (
          <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="font-medium text-sm mb-1">{q.title}</p>
            <p className="text-xs text-slate-400 mb-3">
              {q.subjectName} · {q.questionCount} questions{q.timeLimitMinutes ? ` · ${q.timeLimitMinutes} min` : ""}
            </p>
            {q.attempted ? (
              <div className="flex items-center justify-between">
                <span className="text-sm text-success-green font-medium">Score: {q.score}/{q.questionCount}</span>
                <button onClick={() => viewResult(q.id)} className="text-xs text-royal-blue hover:underline">Review</button>
              </div>
            ) : (
              <button onClick={() => startQuiz(q.id)} className="rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-xs px-3 py-1.5">
                Start quiz
              </button>
            )}
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
