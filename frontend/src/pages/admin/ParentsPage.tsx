import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, Plus, Pencil, Trash2, UserRound } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { parentsApi, studentsApi } from "../../lib/adminApi";
import type { ParentDto, ParentFormValues, StudentDto } from "../../types/admin";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Parents", to: "/admin/parents", icon: <UserRound size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

const emptyForm: ParentFormValues = { fullName: "", email: "", username: "", phoneNumber: "", studentIds: [] };

export default function ParentsPage() {
  const [parents, setParents] = useState<ParentDto[]>([]);
  const [students, setStudents] = useState<StudentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ParentFormValues>(emptyForm);
  const [lastCreatedPassword, setLastCreatedPassword] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [p, s] = await Promise.all([parentsApi.list(), studentsApi.list()]);
      setParents(p);
      setStudents(s);
    } catch {
      setError("Failed to load parents. Is the backend running?");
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

  function openEdit(p: ParentDto) {
    setEditingId(p.id);
    setForm({
      fullName: p.fullName,
      email: p.email,
      username: p.username ?? "",
      phoneNumber: p.phoneNumber ?? "",
      studentIds: p.children.map((c) => c.id),
    });
    setLastCreatedPassword(null);
    setModalOpen(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      await parentsApi.update(editingId, form);
      setModalOpen(false);
    } else {
      const created = await parentsApi.create(form);
      setLastCreatedPassword(created.temporaryPassword ?? null);
    }
    loadAll();
  }

  async function remove(id: string) {
    if (!confirm("Delete this parent account? This cannot be undone.")) return;
    await parentsApi.remove(id);
    loadAll();
  }

  function toggleId(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Parents</h1>
        <button onClick={openCreate} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Add parent
        </button>
      </div>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Linked students</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>}
            {!loading && parents.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No parents yet.</td></tr>
            )}
            {parents.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{p.fullName}</td>
                <td className="px-4 py-3 text-slate-500">{p.email}</td>
                <td className="px-4 py-3">{p.children.map((c) => c.fullName).join(", ") || "—"}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(p)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => remove(p.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={editingId ? "Edit parent" : "Add parent"} open={modalOpen} onClose={() => setModalOpen(false)}>
        {lastCreatedPassword ? (
          <div className="space-y-4">
            <p className="text-sm">
              Parent account created. Share this temporary password with them — it won't be shown again:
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
            <Field label="Linked students">
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {students.map((s) => (
                  <label key={s.id} className={`text-xs px-2 py-1 rounded-full border cursor-pointer ${form.studentIds.includes(s.id) ? "bg-royal-blue text-white border-royal-blue" : "border-slate-300 dark:border-slate-700"}`}>
                    <input type="checkbox" className="hidden" checked={form.studentIds.includes(s.id)} onChange={() => setForm({ ...form, studentIds: toggleId(form.studentIds, s.id) })} />
                    {s.fullName} ({s.studentCode})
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
