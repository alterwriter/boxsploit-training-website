import { Crown, Filter, LayoutGrid, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CourseCard } from "../components/CourseCard";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { fetchCourses } from "../lib/api";
import type { CourseListItem } from "../types";

const tiers = [
  { label: "All", value: undefined },
  { label: "Premium", value: "premium" },
  { label: "Free", value: "free" },
];

export function CatalogPage() {
  const { token } = useAuth();
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchCourses({ q: query, type, token: token || undefined })
      .then((res) => {
        setCourses(res.courses);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query, type, token]);

  const premiumCount = useMemo(() => courses.filter((c) => c.isPremium).length, [courses]);
  const freeCount = useMemo(() => courses.filter((c) => !c.isPremium).length, [courses]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Catalog"
        title="Training catalog"
        description="Enterprise-ready security labs. Free tracks for fundamentals, premium for deep-dive video + practical modules."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total courses" value={courses.length} icon={<LayoutGrid size={16} />} />
        <StatCard label="Premium labs" value={premiumCount} icon={<Crown size={16} />} highlight />
        <StatCard label="Free starters" value={freeCount} icon={<ShieldCheck size={16} />} />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Filter size={16} className="text-brand" />
          Filters
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search course titles or summaries"
          className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white outline-none ring-0 focus:border-brand focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          {tiers.map((option) => (
            <button
              key={option.label}
              onClick={() => setType(option.value)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                type === option.value
                  ? "bg-brand text-slate-900"
                  : "border border-white/10 text-white hover:border-brand/60"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {type === "premium" ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-brand/30 bg-brand/5 px-4 py-3 text-sm text-white md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand">Premium membership</p>
            <p className="text-base font-semibold text-white">
              Unlock video walkthroughs, guided practicals, and admin reporting.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-brand/40 bg-white/5 px-3 py-2 text-xs uppercase text-brand">
              Includes certificates
            </span>
            <span className="rounded-xl border border-brand/40 bg-white/5 px-3 py-2 text-xs uppercase text-brand">
              Team-ready
            </span>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      {loading ? (
        <div className="text-sm text-slate-400">Loading courses…</div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-sm text-slate-300">
          No courses found. Try another filter.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
        highlight ? "border-brand/50 bg-brand/5" : "border-white/10 bg-white/5"
      }`}
    >
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
        <p className="text-2xl font-semibold text-white">{value}</p>
      </div>
      <div className="rounded-full border border-white/10 bg-white/5 p-2 text-brand">{icon}</div>
    </div>
  );
}
