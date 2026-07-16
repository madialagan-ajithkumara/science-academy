import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, FileText, BookOpen, Plus, Trash2, Download, HelpCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { subjectsApi } from "../../lib/adminApi";
import { resourcesApi, triggerAuthenticatedDownload } from "../../lib/learningApi";
import type { SubjectDto } from "../../types/admin";
import type { ResourceDto, ResourceType } from "../../types/learning";

const navItems = [
  { label: "Overview", to: "/teacher", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/teacher/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Homework", to: "/teacher/homework", icon: <ClipboardList size={18} /> },
  { label: "Quizzes", to: "/teacher/quizzes", icon: <HelpCircle size={18} /> },
  { label: "Exams", to: "/teacher/exams", icon: <FileText size={18} /> },
  { label: "Resources", to: "/teacher/resources", icon: <BookOpen size={18} /> },
];

const TYPES: ResourceType[] = ["NOTES", "PAST_PAPER", "VIDEO", "REFERENCE"];

export default function TeacherResourcesPage() {
  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ResourceType>("NOTES");
  const [subjectId, setSubjectId] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function loadAll() {
    const [r, s] = await Promise.all([resourcesApi.listAll(), subjectsApi.list()]);
    setResources(r);
    setSubjects(s);
    if (s.length) setSubjectId((v) => v || s[0].id);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    await resourcesApi.upload(subjectId, title, type, file);
    setModalOpen(false);
    setTitle("");
    setFile(null);
    loadAll();
  }

  async function remove(id: string) {
    if (!confirm("Delete this resource?")) return;
    await resourcesApi.remove(id);
    loadAll();
  }

  return (
    <PortalLayout title="Teacher Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Learning Resources</h1>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Upload resource
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {resources.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No resources uploaded yet.</td></tr>
            )}
            {resources.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{r.title}</td>
                <td className="px-4 py-3">{r.type.replace("_", " ")}</td>
                <td className="px-4 py-3 text-slate-500">{r.subjectName}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => triggerAuthenticatedDownload(resourcesApi.downloadPath(r.id), r.fileName)} aria-label="Download"><Download size={16} /></button>
                  <button onClick={() => remove(r.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title="Upload resource" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Title">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
          </Field>
          <Field label="Type">
            <select value={type} onChange={(e) => setType(e.target.value as ResourceType)} className="input">
              {TYPES.map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}
            </select>
          </Field>
          <Field label="Subject">
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="input">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="File">
            <input required type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
          </Field>
          <div className="pt-2">
            <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">Upload</button>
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
