interface Props {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "blue" | "green" | "orange" | "red";
}

const accentClasses: Record<NonNullable<Props["accent"]>, string> = {
  blue: "text-royal-blue",
  green: "text-success-green",
  orange: "text-warning-orange",
  red: "text-error-red",
};

export function StatCard({ label, value, hint, accent = "blue" }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${accentClasses[accent]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
