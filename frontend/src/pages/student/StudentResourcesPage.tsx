import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarCheck, ClipboardList, Trophy, Sparkles, CreditCard, Bookmark, Download, HelpCircle, BookOpen } from "lucide-react";
import { PortalLayout } from "../../components/PortalLayout";
import { resourcesApi, triggerAuthenticatedDownload } from "../../lib/learningApi";
import type { ResourceDto } from "../../types/learning";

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

export default function StudentResourcesPage() {
  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [search, setSearch] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  async function load() {
    setResources(await resourcesApi.listForStudent());
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleBookmark(id: string) {
    await resourcesApi.toggleBookmark(id);
    load();
  }

  const filtered = resources.filter((r) => {
    if (bookmarkedOnly && !r.bookmarked) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <PortalLayout title="Student Portal" navItems={navItems}>
      <h1 className="text-xl font-semibold mb-4">Learning Resources</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <input placeholder="Search resources..." value={search} onChange={(e) => setSearch(e.target.value)} className="input max-w-xs" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={bookmarkedOnly} onChange={(e) => setBookmarkedOnly(e.target.checked)} />
          Bookmarked only
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 && <p className="text-sm text-slate-400">No resources found.</p>}
        {filtered.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-start justify-between mb-1">
              <p className="font-medium text-sm">{r.title}</p>
              <button onClick={() => toggleBookmark(r.id)} aria-label="Bookmark">
                <Bookmark size={16} className={r.bookmarked ? "fill-royal-blue text-royal-blue" : "text-slate-400"} />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-3">{r.subjectName} · {r.type.replace("_", " ")}</p>
            <button
              onClick={() => triggerAuthenticatedDownload(resourcesApi.downloadPath(r.id), r.fileName)}
              className="flex items-center gap-1 text-xs text-royal-blue hover:underline"
            >
              <Download size={14} /> Download
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
