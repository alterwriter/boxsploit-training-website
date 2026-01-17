import { Activity, Check, Crown, GraduationCap, Shield, Sparkles, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CourseCard } from "../components/CourseCard";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { fetchCourses } from "../lib/api";
import type { CourseListItem } from "../types";

const featureItems = [
  {
    title: "Live Defense Drills",
    description: "Tabletop and live-fire labs mirroring real incidents.",
    icon: Activity,
  },
  {
    title: "Premium + Free Tracks",
    description: "Free fundamentals plus premium deep dives for teams that need speed.",
    icon: GraduationCap,
  },
  {
    title: "Practical Delivery",
    description: "Video modules paired with guided exercises you can repeat anytime.",
    icon: Shield,
  },
];

export function HomePage() {
  const { user } = useAuth();
  const [highlighted, setHighlighted] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses({ type: "premium" })
      .then((res) => setHighlighted(res.courses.slice(0, 3)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-16">
      <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            <Sparkles size={14} />
            Boxsploit Training Labs
          </div>
          <h1 className="font-display text-4xl font-semibold leading-tight text-white md:text-5xl">
            Enterprise-grade security training to ship faster and stay secure.
          </h1>
          <p className="max-w-2xl text-lg text-slate-300">
            Launch-ready courses for Linux hardening, API defense, and incident response. Free tracks
            get teams moving; premium unlocks video walkthroughs, practical modules, and admin
            reporting.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/courses"
              className="rounded-2xl bg-brand px-6 py-3 text-base font-semibold text-slate-900 shadow-xl shadow-brand/30 transition hover:-translate-y-1 hover:bg-emerald-300"
            >
              Browse the catalog
            </Link>
            <Link
              to="/premium"
              className="rounded-2xl border border-white/10 px-6 py-3 text-base font-semibold text-white transition hover:-translate-y-1 hover:border-brand"
            >
              See premium labs
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2">
              <Shield size={16} className="text-brand" />
              <span>Postgres-backed auth</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2">
              <GraduationCap size={16} className="text-brand" />
              <span>Premium & free tracks</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2">
              <Users size={16} className="text-brand" />
              <span>Admin insights</span>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 via-slate-900 to-slate-950 p-6 shadow-2xl shadow-brand/10">
          <div className="absolute inset-0 opacity-30">
            <div className="grid-overlay h-full w-full" />
          </div>
          <div className="relative space-y-5">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">LIVE TRACK</p>
                <p className="text-lg font-semibold text-white">API Defense Lab</p>
              </div>
              <span className="rounded-full bg-brand/20 px-3 py-1 text-xs font-semibold text-brand">
                Premium
              </span>
            </div>
            <div className="rounded-2xl border border-white/5 bg-black/40 p-4">
              <p className="text-sm text-slate-300">
                Go from threat model to runtime protections with scoped JWT, WAF tuning, and anomaly
                detections. Includes a YouTube walkthrough and a practical module.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white">Token rotation</span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white">Rate limit</span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white">Threat model</span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {featureItems.map((item) => (
                <div key={item.title} className="rounded-2xl border border-white/5 bg-white/5 px-3 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <item.icon size={18} className="text-brand" />
                    {item.title}
                  </div>
                  <p className="mt-2 text-xs text-slate-300">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-brand">Free track</p>
          <h3 className="font-display text-2xl font-semibold text-white">Get started fast</h3>
          <p className="text-sm text-slate-300">
            Free courses cover the fundamentals so teams can start practicing without approvals.
          </p>
          <div className="space-y-2 text-sm text-slate-200">
            {["Foundation modules", "YouTube walkthroughs (selected)", "Instant enroll"].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Check size={14} className="text-brand" />
                {item}
              </div>
            ))}
          </div>
          <Link
            to={user ? "/courses" : "/register"}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:border-brand"
          >
            {user ? "Continue free track" : "Create free account"}
          </Link>
        </div>
        <div className="space-y-3 rounded-2xl border border-brand/50 bg-brand/5 p-4 shadow-lg shadow-brand/20">
          <p className="text-xs uppercase tracking-[0.3em] text-brand">Premium track</p>
          <h3 className="font-display text-2xl font-semibold text-white">Deep dives + reporting</h3>
          <p className="text-sm text-slate-200">
            Premium unlocks all modules, practical guides, certificates, and admin insights for teams.
          </p>
          <div className="space-y-2 text-sm text-slate-100">
            {[
              "All modules unlocked",
              "Practical lab guides and checklists",
              "Completion certificates",
              "Admin overview & latest enrollments",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Crown size={14} className="text-brand" />
                {item}
              </div>
            ))}
          </div>
          <Link
            to="/premium"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-emerald-300"
          >
            See premium catalog
          </Link>
        </div>
      </section>

      <section className="space-y-8">
        <SectionHeader
          eyebrow="Curriculum"
          title="Highlighted premium labs"
          description="Deep-dive labs that include video + practical modules to rehearse with your team."
        />
        {error ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}
        {loading ? (
          <div className="text-sm text-slate-400">Loading highlighted courses…</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {highlighted.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
