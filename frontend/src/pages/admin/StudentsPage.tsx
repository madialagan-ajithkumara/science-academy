import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, Plus, Pencil, Trash2 } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { classroomsApi, studentsApi, subjectsApi } from "../../lib/adminApi";
import type { ClassroomDto, StudentDto, StudentFormValues, SubjectDto } from "../../types/admin";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

const emptyForm: StudentFormValues = {
  fullName: "",
  email: "",
  username: "",
  phoneNumber: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  stream: "",
  classroomId: undefined,
  admissionDate: "",
  subjectIds: [],
};

const ACADEMIC_STATUSES = ["ACTIVE", "SUSPENDED", "TRANSFERRED", "GRADUATED", "WITHDRAWN"];

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StudentFormValues>(emptyForm);
  const [lastCreatedPassword, setLastCreatedPassword] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [s, subj, c] = await Promise.all([studentsApi.list(), subjectsApi.list(), classroomsApi.list()]);
      setStudents(s);
      setSubjects(subj);
      setClassrooms(c);
    } catch {
      setError("Failed to load students. Is the backend running?");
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

  function openEdit(s: StudentDto) {
    setEditingId(s.id);
    setForm({
      fullName: s.fullName,
      email: s.email,
      username: s.username ?? "",
      phoneNumber: s.phoneNumber ?? "",
      dateOfBirth: s.dateOfBirth ?? "",
      gender: s.gender ?? "",
      address: s.address ?? "",
      stream: s.stream ?? "",
      classroomId: s.classroom?.id,
      admissionDate: s.admissionDate ?? "",
      subjectIds: s.subjects.map((x) => x.id),
    });
    setLastCreatedPassword(null);
    setModalOpen(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      await studentsApi.update(editingId, form);
      setModalOpen(false);
    } else {
      const created = await studentsApi.create(form);
      setLastCreatedPassword(created.temporaryPassword ?? null);
    }
    loadAll();
  }

  async function remove(id: string) {
    if (!confirm("Delete this student account? This cannot be undone.")) return;
    await studentsApi.remove(id);
    loadAll();
  }

  async function changeStatus(id: string, status: string) {
    await studentsApi.setStatus(id, status);
    loadAll();
  }

  function toggleId(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Students</h1>
        <button onClick={openCreate} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Add student
        </button>
      </div>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Classroom</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>}
            {!loading && students.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No students yet.</td></tr>
            )}
            {students.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-mono text-xs">{s.studentCode}</td>
                <td className="px-4 py-3 font-medium">{s.fullName}</td>
                <td className="px-4 py-3">{s.classroom?.name ?? "—"}</td>
                <td className="px-4 py-3">
                  <select
                    value={s.academicStatus}
                    onChange={(e) => changeStatus(s.id, e.target.value)}
                    className="text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1"
                  >
                    {ACADEMIC_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(s)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => remove(s.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={editingId ? "Edit student" : "Add student"} open={modalOpen} onClose={() => setModalOpen(false)}>
        {lastCreatedPassword ? (
          <div className="space-y-4">
            <p className="text-sm">
              Student account created. Share this temporary password with them — it won't be shown again:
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
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date of birth">
                <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="input" />
              </Field>
              <Field label="Gender">
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="input">
                  <option value="">—</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </Field>
            </div>
            <Field label="Address">
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Stream">
                <input value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })} className="input" placeholder="Physical Science" />
              </Field>
              <Field label="Classroom">
                <select value={form.classroomId ?? ""} onChange={(e) => setForm({ ...form, classroomId: e.target.value || undefined })} className="input">
                  <option value="">—</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Admission date">
              <input type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} className="input" />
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
