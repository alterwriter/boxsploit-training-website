import { BadgeCheck, Crown, Rocket, Shield, Sparkles, Workflow } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CourseCard } from "../components/CourseCard";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { fetchCourses } from "../lib/api";
import type { CourseListItem } from "../types";

const perks = [
  "Full video walkthroughs and replay",
  "Practical lab guides with checklists",
  "Certificate of completion",
  "Progress tracking and instant enroll",
  "Admin insights (enrollments & latest activity)",
];

export function PremiumPage() {
  const { user } = useAuth();
  const [premiumCourses, setPremiumCourses] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses({ type: "premium" })
      .then((res) => {
        setPremiumCourses(res.courses);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12">
      <section className="grid gap-10 rounded-3xl border border-brand/30 bg-brand/5 px-6 py-10 shadow-xl shadow-brand/10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            <Crown size={14} />
            Premium Membership
          </div>
          <h1 className="font-display text-4xl font-semibold leading-tight text-white">
            Premium labs built to ship faster and stay secure.
          </h1>
          <p className="text-lg text-slate-200">
            Unlock production-grade training with YouTube walkthroughs, practical modules, and admin
            reporting that shows your team’s progress.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/courses?type=premium"
              className="rounded-2xl bg-brand px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-brand/30 transition hover:-translate-y-1 hover:bg-emerald-300"
            >
              Browse premium catalog
            </Link>
            <Link
              to={user ? "/courses" : "/register"}
              className="rounded-2xl border border-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-1 hover:border-brand"
            >
              {user ? "Continue learning" : "Start free account"}
            </Link>
          </div>
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.25em] text-brand">
            <span className="rounded-full border border-brand/30 bg-white/5 px-3 py-1">Video</span>
            <span className="rounded-full border border-brand/30 bg-white/5 px-3 py-1">Practical</span>
            <span className="rounded-full border border-brand/30 bg-white/5 px-3 py-1">Certificates</span>
          </div>
        </div>
        <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          {perks.map((perk) => (
            <div
              key={perk}
              className="flex items-center gap-3 rounded-xl border border-white/5 bg-black/30 px-3 py-2 text-sm text-slate-100"
            >
              <BadgeCheck size={16} className="text-brand" />
              {perk}
            </div>
          ))}
          <div className="flex items-center gap-2 rounded-xl border border-brand/40 bg-brand/10 px-3 py-2 text-sm font-semibold text-brand">
            <Sparkles size={16} />
            Ships with Boxsploit support
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <SectionHeader
          eyebrow="Premium catalog"
          title="Deep-dive labs with video + practical modules"
          description="Pick a premium course, enroll instantly, and unlock all modules with guided steps."
        />
        {error ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}
        {loading ? (
          <div className="text-sm text-slate-400">Loading premium courses…</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {premiumCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 lg:grid-cols-3">
        <Feature
          icon={<Rocket className="text-brand" size={20} />}
          title="Faster onboarding"
          description="Launch-ready tracks your team can start today—no prep or slides required."
        />
        <Feature
          icon={<Shield className="text-brand" size={20} />}
          title="Risk-focused"
          description="Labs mirror real outages and attacks so your engineers rehearse what matters."
        />
        <Feature
          icon={<Workflow className="text-brand" size={20} />}
          title="Admin controls"
          description="Stats, latest enrollments, and course builder so you can keep content fresh."
        />
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        {icon}
        {title}
      </div>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
    </div>
  );
}
