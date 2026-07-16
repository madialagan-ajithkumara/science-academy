import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, CreditCard, GraduationCap, Bell } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { StatCard } from "../../components/StatCard";
import { attendanceApi, meApi } from "../../lib/attendanceApi";
import { invoicesApi } from "../../lib/feesApi";
import type { AttendanceSummaryDto } from "../../types/attendance";

const navItems = [
  { label: "Overview", to: "/parent", icon: <LayoutDashboard size={18} /> },
  { label: "Attendance", to: "/parent/attendance", icon: <CalendarCheck size={18} /> },
  { label: "Payments", to: "/parent/payments", icon: <CreditCard size={18} /> },
  { label: "Academics", to: "/parent/academics", icon: <GraduationCap size={18} /> },
  { label: "Notifications", to: "/parent/notifications", icon: <Bell size={18} /> },
];

export default function ParentDashboard() {
  const [attendance, setAttendance] = useState<AttendanceSummaryDto | null>(null);
  const [outstanding, setOutstanding] = useState<number | null>(null);
  const [childName, setChildName] = useState<string | null>(null);

  useEffect(() => {
    meApi.parentProfile().then((p) => {
      if (p.children.length === 0) return;
      const firstChild = p.children[0];
      setChildName(firstChild.fullName);
      attendanceApi.studentSummary(firstChild.id).then(setAttendance).catch(() => setAttendance(null));
      invoicesApi
        .forStudent(firstChild.id)
        .then((invs) => setOutstanding(invs.filter((i) => i.status === "PENDING").reduce((s, i) => s + i.balance, 0)))
        .catch(() => setOutstanding(null));
    });
  }, []);

  return (
    <PortalLayout title="Parent Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-1">Monitoring Overview</h1>
      <p className="text-sm text-slate-500 mb-6">
        {childName
          ? `Showing ${childName}'s attendance and fee balance (Phases 3 & 4 live). Exam results populate once Phase 6 ships.`
          : "Link a student to your account to see their attendance, fees, and results here."}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Attendance"
          value={attendance ? `${attendance.attendancePercentage}%` : "—"}
          accent={attendance?.belowThresholdAlert ? "red" : "green"}
        />
        <StatCard label="Outstanding Balance" value={outstanding !== null ? `Rs. ${outstanding.toLocaleString()}` : "—"} accent={outstanding ? "red" : "green"} />
        <StatCard label="Latest Exam Result" value="—" />
        <StatCard label="Homework Completion" value="—" />
      </div>
    </PortalLayout>
  );
}
