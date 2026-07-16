import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { invoicesApi } from "../../lib/feesApi";
import type { InvoiceDto } from "../../types/fees";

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

export default function StudentPaymentsPage() {
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);

  useEffect(() => {
    invoicesApi.myInvoices().then(setInvoices);
  }, []);

  const outstanding = invoices.filter((i) => i.status === "PENDING").reduce((sum, i) => sum + i.balance, 0);
  const totalPaid = invoices.reduce((sum, i) => sum + i.paidAmount, 0);

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Payments</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Outstanding Balance" value={`Rs. ${outstanding.toLocaleString()}`} accent={outstanding > 0 ? "red" : "green"} />
        <StatCard label="Total Paid" value={`Rs. ${totalPaid.toLocaleString()}`} accent="green" />
        <StatCard label="Invoices" value={invoices.length} />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No invoices yet.</td></tr>
            )}
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t border-slate-100 dark:border-slate-800">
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
                        : "bg-warning-orange/10 text-warning-orange"
                    }`}
                  >
                    {inv.overdue ? "OVERDUE" : inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalLayout>
  );
}
