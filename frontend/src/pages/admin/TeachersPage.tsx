import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, Plus, Pencil, Trash2, Ban, CheckCircle } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { classroomsApi, subjectsApi, teachersApi } from "../../lib/adminApi";
import type { ClassroomDto, SubjectDto, TeacherDto, TeacherFormValues } from "../../types/admin";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

const emptyForm: TeacherFormValues = {
  fullName: "",
  email: "",
  username: "",
  phoneNumber: "",
  nicNumber: "",
  hireDate: "",
  bio: "",
  subjectIds: [],
  classroomIds: [],
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<TeacherDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TeacherFormValues>(emptyForm);
  const [lastCreatedPassword, setLastCreatedPassword] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [t, s, c] = await Promise.all([teachersApi.list(), subjectsApi.list(), classroomsApi.list()]);
      setTeachers(t);
      setSubjects(s);
      setClassrooms(c);
    } catch {
      setError("Failed to load teachers. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setLastCreatedPassword(null);
    setModalOpen(true);
  }

  function openEdit(t: TeacherDto) {
    setEditingId(t.id);
    setForm({
      fullName: t.fullName,
      email: t.email,
      username: t.username ?? "",
      phoneNumber: t.phoneNumber ?? "",
      nicNumber: t.nicNumber ?? "",
      hireDate: t.hireDate ?? "",
      bio: t.bio ?? "",
      subjectIds: t.subjects.map((s) => s.id),
      classroomIds: t.classrooms.map((c) => c.id),
    });
    setLastCreatedPassword(null);
    setModalOpen(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      await teachersApi.update(editingId, form);
      setModalOpen(false);
    } else {
      const created = await teachersApi.create(form);
      setLastCreatedPassword(created.temporaryPassword ?? null);
    }
    loadAll();
  }

  async function remove(id: string) {
    if (!confirm("Delete this teacher account? This cannot be undone.")) return;
    await teachersApi.remove(id);
    loadAll();
  }

  async function toggleEnabled(t: TeacherDto) {
    if (t.status === "DISABLED") await teachersApi.enable(t.id);
    else await teachersApi.disable(t.id);
    loadAll();
  }

  function toggleId(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Teachers</h1>
        <button onClick={openCreate} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Add teacher
        </button>
      </div>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Subjects</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>}
            {!loading && teachers.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No teachers yet.</td></tr>
            )}
            {teachers.map((t) => (
              <tr key={t.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{t.fullName}</td>
                <td className="px-4 py-3 text-slate-500">{t.email}</td>
                <td className="px-4 py-3">{t.subjects.map((s) => s.name).join(", ") || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${t.status === "ACTIVE" ? "bg-success-green/10 text-success-green" : "bg-error-red/10 text-error-red"}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(t)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => toggleEnabled(t)} aria-label="Toggle enabled">
                    {t.status === "DISABLED" ? <CheckCircle size={16} className="text-success-green" /> : <Ban size={16} className="text-warning-orange" />}
                  </button>
                  <button onClick={() => remove(t.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={editingId ? "Edit teacher" : "Add teacher"} open={modalOpen} onClose={() => setModalOpen(false)}>
        {lastCreatedPassword ? (
          <div className="space-y-4">
            <p className="text-sm">
              Teacher account created. Share this temporary password with them — it won't be shown again:
            </p>
            <code className="block rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm">{lastCreatedPassword}</code>
            <button onClick={() => setModalOpen(false)} className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Field label="Full name">
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input" />
            </Field>
            <Field label="Email">
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
            </Field>
            <Field label="Username">
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input" />
            </Field>
            <Field label="Phone number">
              <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className="input" />
            </Field>
            <Field label="NIC number">
              <input value={form.nicNumber} onChange={(e) => setForm({ ...form, nicNumber: e.target.value })} className="input" />
            </Field>
            <Field label="Hire date">
              <input type="date" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} className="input" />
            </Field>
            <Field label="Subjects">
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <label key={s.id} className={`text-xs px-2 py-1 rounded-full border cursor-pointer ${form.subjectIds.includes(s.id) ? "bg-royal-blue text-white border-royal-blue" : "border-slate-300 dark:border-slate-700"}`}>
                    <input type="checkbox" className="hidden" checked={form.subjectIds.includes(s.id)} onChange={() => setForm({ ...form, subjectIds: toggleId(form.subjectIds, s.id) })} />
                    {s.name}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="Classrooms">
              <div className="flex flex-wrap gap-2">
                {classrooms.map((c) => (
                  <label key={c.id} className={`text-xs px-2 py-1 rounded-full border cursor-pointer ${form.classroomIds.includes(c.id) ? "bg-royal-blue text-white border-royal-blue" : "border-slate-300 dark:border-slate-700"}`}>
                    <input type="checkbox" className="hidden" checked={form.classroomIds.includes(c.id)} onChange={() => setForm({ ...form, classroomIds: toggleId(form.classroomIds, c.id) })} />
                    {c.name}
                  </label>
                ))}
              </div>
            </Field>
            <div className="pt-2">
              <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">
                Save
              </button>
            </div>
          </form>
        )}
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
