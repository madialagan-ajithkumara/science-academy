import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, CreditCard, GraduationCap, Bell } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { meApi } from "../../lib/attendanceApi";
import { invoicesApi } from "../../lib/feesApi";
import type { ParentDto } from "../../types/admin";
import type { InvoiceDto } from "../../types/fees";

const navItems = [
  { label: "Overview", to: "/parent", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/parent/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Payments", to: "/parent/payments", icon: <CreditCard size={18} /> },
  { label: "Academics", to: "/parent/academics", icon: <GraduationCap size={18} /> },
  { label: "Notifications", to: "/parent/notifications", icon: <Bell size={18} /> },
];

export default function ParentPaymentsPage() {
  const [profile, setProfile] = useState<ParentDto | null>(null);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);

  useEffect(() => {
    meApi.parentProfile().then((p) => {
      setProfile(p);
      if (p.children.length) setSelectedChild(p.children[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    invoicesApi.forStudent(selectedChild).then(setInvoices);
  }, [selectedChild]);

  const outstanding = invoices.filter((i) => i.status === "PENDING").reduce((sum, i) => sum + i.balance, 0);

  return (
    <PortalLayout title="Parent Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Payments</h1>

      {profile && profile.children.length === 0 && (
        <p className="text-sm text-slate-500">No students are linked to your account yet. Contact the academy admin.</p>
      )}

      {profile && profile.children.length > 0 && (
        <>
          <select value={selectedChild ?? ""} onChange={(e) => setSelectedChild(e.target.value)} className="input max-w-xs mb-4">
            {profile.children.map((c) => (
              <option key={c.id} value={c.id}>{c.fullName} ({c.studentCode})</option>
            ))}
          </select>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <StatCard label="Outstanding Balance" value={`Rs. ${outstanding.toLocaleString()}`} accent={outstanding > 0 ? "red" : "green"} />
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
        </>
      )}
    </PortalLayout>
  );
}
