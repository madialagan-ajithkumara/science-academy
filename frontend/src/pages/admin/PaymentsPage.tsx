import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LayoutDashboard, Users, GraduationCap, BookOpen, CreditCard, BarChart3, UserRound, Plus, Trash2, Ban } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { Modal } from "../../components/Modal";
import { StatCard } from "../../components/StatCard";
import { studentsApi } from "../../lib/adminApi";
import { feeStructuresApi, invoicesApi, reportsApi } from "../../lib/feesApi";
import type { StudentDto } from "../../types/admin";
import type {
  CreateInvoiceValues,
  FeeCategory,
  FeeStructureDto,
  FeeStructureFormValues,
  InvoiceDto,
  PaymentMethod,
  RevenueReportDto,
} from "../../types/fees";

const navItems = [
  { label: "Overview", to: "/admin", icon: <LayoutDashboard size={18} /> },
  { label: "Students", to: "/admin/students", icon: <GraduationCap size={18} /> },
  { label: "Teachers", to: "/admin/teachers", icon: <Users size={18} /> },
  { label: "Parents", to: "/admin/parents", icon: <UserRound size={18} /> },
  { label: "Subjects", to: "/admin/subjects", icon: <BookOpen size={18} /> },
  { label: "Payments", to: "/admin/payments", icon: <CreditCard size={18} /> },
  { label: "Analytics", to: "/admin/analytics", icon: <BarChart3 size={18} /> },
];

const CATEGORIES: FeeCategory[] = ["REGISTRATION", "MONTHLY", "EXAMINATION", "SPECIAL_CLASS", "SEMINAR"];
const METHODS: PaymentMethod[] = ["CASH", "BANK_TRANSFER", "ONLINE"];

const emptyFeeForm: FeeStructureFormValues = { category: "MONTHLY", name: "", amount: 0, recurring: false };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function PaymentsPage() {
  const [feeStructures, setFeeStructures] = useState<FeeStructureDto[]>([]);
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [students, setStudents] = useState<StudentDto[]>([]);
  const [revenue, setRevenue] = useState<RevenueReportDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [feeForm, setFeeForm] = useState<FeeStructureFormValues>(emptyFeeForm);

  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState<CreateInvoiceValues>({ studentIds: [], dueDate: todayIso() });

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<InvoiceDto | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [paymentReference, setPaymentReference] = useState("");

  async function loadAll() {
    setError(null);
    try {
      const [fs, inv, st, rev] = await Promise.all([
        feeStructuresApi.list(),
        invoicesApi.list(),
        studentsApi.list(),
        reportsApi.revenue(),
      ]);
      setFeeStructures(fs);
      setInvoices(inv);
      setStudents(st);
      setRevenue(rev);
    } catch {
      setError("Failed to load payments data. Is the backend running?");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function submitFee(e: FormEvent) {
    e.preventDefault();
    await feeStructuresApi.create(feeForm);
    setFeeModalOpen(false);
    setFeeForm(emptyFeeForm);
    loadAll();
  }

  async function removeFee(id: string) {
    if (!confirm("Delete this fee structure?")) return;
    await feeStructuresApi.remove(id);
    loadAll();
  }

  function toggleStudent(id: string) {
    setInvoiceForm((f) => ({
      ...f,
      studentIds: f.studentIds.includes(id) ? f.studentIds.filter((x) => x !== id) : [...f.studentIds, id],
    }));
  }

  async function submitInvoice(e: FormEvent) {
    e.preventDefault();
    if (invoiceForm.studentIds.length === 0) return;
    await invoicesApi.create(invoiceForm);
    setInvoiceModalOpen(false);
    setInvoiceForm({ studentIds: [], dueDate: todayIso() });
    loadAll();
  }

  async function cancelInvoice(id: string) {
    if (!confirm("Cancel this invoice?")) return;
    await invoicesApi.cancel(id);
    loadAll();
  }

  function openPayment(invoice: InvoiceDto) {
    setPayingInvoice(invoice);
    setPaymentAmount(invoice.balance);
    setPaymentMethod("CASH");
    setPaymentReference("");
    setPaymentModalOpen(true);
  }

  async function submitPayment(e: FormEvent) {
    e.preventDefault();
    if (!payingInvoice) return;
    await invoicesApi.recordPayment(payingInvoice.id, paymentAmount, paymentMethod, paymentReference || undefined);
    setPaymentModalOpen(false);
    loadAll();
  }

  return (
    <PortalLayout title="Admin Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Payments</h1>

      {error && <p className="text-sm text-error-red mb-4">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Monthly Revenue" value={revenue ? `Rs. ${revenue.monthlyRevenue.toLocaleString()}` : "—"} accent="green" />
        <StatCard label="Outstanding" value={revenue ? `Rs. ${revenue.outstandingTotal.toLocaleString()}` : "—"} accent="red" />
        <StatCard label="Overdue Invoices" value={revenue?.overdueInvoiceCount ?? "—"} accent="orange" />
        <StatCard label="Paid Invoices" value={revenue?.paidInvoiceCount ?? "—"} accent="green" />
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Fee structures</h2>
        <button onClick={() => setFeeModalOpen(true)} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Add fee structure
        </button>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto mb-10">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Recurring</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {feeStructures.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No fee structures yet.</td></tr>
            )}
            {feeStructures.map((f) => (
              <tr key={f.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3">{f.category.replace("_", " ")}</td>
                <td className="px-4 py-3 font-medium">{f.name}</td>
                <td className="px-4 py-3">Rs. {f.amount.toLocaleString()}</td>
                <td className="px-4 py-3">{f.recurring ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => removeFee(f.id)} aria-label="Delete" className="text-error-red"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Invoices</h2>
        <button onClick={() => setInvoiceModalOpen(true)} className="flex items-center gap-1 rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm px-3 py-2">
          <Plus size={16} /> Create invoice
        </button>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-400">No invoices yet.</td></tr>
            )}
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3">
                  <div className="font-medium">{inv.studentName}</div>
                  <div className="text-xs text-slate-400 font-mono">{inv.studentCode}</div>
                </td>
                <td className="px-4 py-3">{inv.description}</td>
                <td className="px-4 py-3">Rs. {inv.amount.toLocaleString()}</td>
                <td className="px-4 py-3">Rs. {inv.balance.toLocaleString()}</td>
                <td className="px-4 py-3">{inv.dueDate}</td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      inv.status === "PAID"
                        ? "bg-success-green/10 text-success-green"
                        : inv.overdue
                        ? "bg-error-red/10 text-error-red"
                        : inv.status === "CANCELLED"
                        ? "bg-slate-200 text-slate-500 dark:bg-slate-800"
                        : "bg-warning-orange/10 text-warning-orange"
                    }`}
                  >
                    {inv.overdue ? "OVERDUE" : inv.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {inv.status === "PENDING" && (
                    <>
                      <button onClick={() => openPayment(inv)} className="text-xs text-royal-blue hover:underline">Record payment</button>
                      <button onClick={() => cancelInvoice(inv.id)} aria-label="Cancel" className="text-error-red"><Ban size={16} className="inline" /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title="Add fee structure" open={feeModalOpen} onClose={() => setFeeModalOpen(false)}>
        <form onSubmit={submitFee} className="space-y-3">
          <Field label="Category">
            <select value={feeForm.category} onChange={(e) => setFeeForm({ ...feeForm, category: e.target.value as FeeCategory })} className="input">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
            </select>
          </Field>
          <Field label="Name">
            <input required value={feeForm.name} onChange={(e) => setFeeForm({ ...feeForm, name: e.target.value })} className="input" />
          </Field>
          <Field label="Amount (Rs.)">
            <input required type="number" min={0} value={feeForm.amount} onChange={(e) => setFeeForm({ ...feeForm, amount: Number(e.target.value) })} className="input" />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={feeForm.recurring} onChange={(e) => setFeeForm({ ...feeForm, recurring: e.target.checked })} />
            Recurring (e.g. monthly)
          </label>
          <div className="pt-2">
            <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">Save</button>
          </div>
        </form>
      </Modal>

      <Modal title="Create invoice" open={invoiceModalOpen} onClose={() => setInvoiceModalOpen(false)}>
        <form onSubmit={submitInvoice} className="space-y-3">
          <Field label="Fee structure (optional)">
            <select
              value={invoiceForm.feeStructureId ?? ""}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, feeStructureId: e.target.value || undefined })}
              className="input"
            >
              <option value="">Custom charge</option>
              {feeStructures.map((f) => <option key={f.id} value={f.id}>{f.name} — Rs. {f.amount.toLocaleString()}</option>)}
            </select>
          </Field>
          <Field label="Description (optional, overrides fee structure name)">
            <input value={invoiceForm.description ?? ""} onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })} className="input" />
          </Field>
          <Field label="Amount override (optional)">
            <input
              type="number"
              min={0}
              value={invoiceForm.amountOverride ?? ""}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, amountOverride: e.target.value ? Number(e.target.value) : undefined })}
              className="input"
            />
          </Field>
          <Field label="Due date">
            <input required type="date" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })} className="input" />
          </Field>
          <Field label="Students">
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {students.map((s) => (
                <label key={s.id} className={`text-xs px-2 py-1 rounded-full border cursor-pointer ${invoiceForm.studentIds.includes(s.id) ? "bg-royal-blue text-white border-royal-blue" : "border-slate-300 dark:border-slate-700"}`}>
                  <input type="checkbox" className="hidden" checked={invoiceForm.studentIds.includes(s.id)} onChange={() => toggleStudent(s.id)} />
                  {s.fullName}
                </label>
              ))}
            </div>
          </Field>
          <div className="pt-2">
            <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">
              Create for {invoiceForm.studentIds.length} student(s)
            </button>
          </div>
        </form>
      </Modal>

      <Modal title="Record payment" open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)}>
        {payingInvoice && (
          <form onSubmit={submitPayment} className="space-y-3">
            <p className="text-sm text-slate-500">
              {payingInvoice.studentName} — balance Rs. {payingInvoice.balance.toLocaleString()}
            </p>
            <Field label="Amount (Rs.)">
              <input required type="number" min={0.01} step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} className="input" />
            </Field>
            <Field label="Method">
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="input">
                {METHODS.map((m) => <option key={m} value={m}>{m.replace("_", " ")}</option>)}
              </select>
            </Field>
            <Field label="Reference (optional)">
              <input value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} className="input" placeholder="Bank slip / transaction ID" />
            </Field>
            <div className="pt-2">
              <button type="submit" className="w-full rounded-lg bg-royal-blue hover:bg-dark-navy text-white text-sm font-medium py-2.5">Record payment</button>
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
