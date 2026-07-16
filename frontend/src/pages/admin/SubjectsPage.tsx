import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, Plus, Pencil, Trash2 } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { classroomsApi, subjectsApi } from "../../lib/adminApi";
import type { ClassroomDto, ClassroomFormValues, SubjectDto, SubjectFormValues } from "../../types/admin";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

const emptySubject: SubjectFormValues = { name: "", code: "", description: "" };
const emptyClassroom: ClassroomFormValues = { name: "", stream: "", capacity: undefined };

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState<SubjectFormValues>(emptySubject);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);

  const [classroomModalOpen, setClassroomModalOpen] = useState(false);
  const [classroomForm, setClassroomForm] = useState<ClassroomFormValues>(emptyClassroom);
  const [editingClassroomId, setEditingClassroomId] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [s, c] = await Promise.all([subjectsApi.list(), classroomsApi.list()]);
      setSubjects(s);
      setClassrooms(c);
    } catch {
      setError("Failed to load subjects/classrooms. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openCreateSubject() {
    setEditingSubjectId(null);
    setSubjectForm(emptySubject);
    setSubjectModalOpen(true);
  }

  function openEditSubject(s: SubjectDto) {
    setEditingSubjectId(s.id);
    setSubjectForm({ name: s.name, code: s.code, description: s.description ?? "" });
    setSubjectModalOpen(true);
  }

  async function submitSubject(e: FormEvent) {
    e.preventDefault();
    if (editingSubjectId) {
      await subjectsApi.update(editingSubjectId, subjectForm);
    } else {
      await subjectsApi.create(subjectForm);
    }
    setSubjectModalOpen(false);
    loadAll();
  }

  async function removeSubject(id: string) {
    if (!confirm("Delete this subject?")) return;
    await subjectsApi.remove(id);
    loadAll();
  }

  function openCreateClassroom() {
    setEditingClassroomId(null);
    setClassroomForm(emptyClassroom);
    setClassroomModalOpen(true);
  }

  function openEditClassroom(c: ClassroomDto) {
    setEditingClassroomId(c.id);
    setClassroomForm({ name: c.name, stream: c.stream ?? "", capacity: c.capacity ?? undefined });
    setClassroomModalOpen(true);
  }

  async function submitClassroom(e: FormEvent) {
    e.preventDefault();
    if (editingClassroomId) {
      await classroomsApi.update(editingClassroomId, classroomForm);
    } else {
      await classroomsApi.create(classroomForm);
    }
    setClassroomModalOpen(false);
    loadAll();
  }

  async function removeClassroom(id: string) {
    if (!confirm("Delete this classroom?")) return;
    await classroomsApi.remove(id);
    loadAll();
  }

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Subjects</h1>
        <button
          onClick={openCreateSubject}
          className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2"
        >
          <Plus size={16} /> Add subject
        </button>
      </div>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto mb-10">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>
            )}
            {!loading && subjects.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No subjects yet.</td></tr>
            )}
            {subjects.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3">{s.code}</td>
                <td className="px-4 py-3 text-slate-500">{s.description}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEditSubject(s)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => removeSubject(s.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Classrooms</h1>
        <button
          onClick={openCreateClassroom}
          className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2"
        >
          <Plus size={16} /> Add classroom
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Stream</th>
              <th className="px-4 py-3">Capacity</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {!loading && classrooms.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No classrooms yet.</td></tr>
            )}
            {classrooms.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">{c.stream}</td>
                <td className="px-4 py-3">{c.capacity ?? "—"}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEditClassroom(c)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => removeClassroom(c.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={editingSubjectId ? "Edit subject" : "Add subject"} open={subjectModalOpen} onClose={() => setSubjectModalOpen(false)}>
        <form onSubmit={submitSubject} className="space-y-3">
          <Field label="Name">
            <input required value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} className="input" />
          </Field>
          <Field label="Code">
            <input required value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} className="input" />
          </Field>
          <Field label="Description">
            <textarea value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} className="input" rows={3} />
          </Field>
          <SubmitRow />
        </form>
      </Modal>

      <Modal title={editingClassroomId ? "Edit classroom" : "Add classroom"} open={classroomModalOpen} onClose={() => setClassroomModalOpen(false)}>
        <form onSubmit={submitClassroom} className="space-y-3">
          <Field label="Name">
            <input required value={classroomForm.name} onChange={(e) => setClassroomForm({ ...classroomForm, name: e.target.value })} className="input" />
          </Field>
          <Field label="Stream">
            <input value={classroomForm.stream} onChange={(e) => setClassroomForm({ ...classroomForm, stream: e.target.value })} className="input" />
          </Field>
          <Field label="Capacity">
            <input
              type="number"
              value={classroomForm.capacity ?? ""}
              onChange={(e) => setClassroomForm({ ...classroomForm, capacity: e.target.value ? Number(e.target.value) : undefined })}
              className="input"
            />
          </Field>
          <SubmitRow />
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

function SubmitRow() {
  return (
    <div className="pt-2">
      <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">
        Save
      </button>
    </div>
  );
}
