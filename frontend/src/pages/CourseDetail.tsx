import { Crown, Lock, Play, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { enrollCourse, fetchCourse } from "../lib/api";
import type { CourseDetail as CourseDetailType } from "../types";

const premiumIncludes = [
  "All modules unlocked",
  "Video walkthroughs",
  "Practical lab guide",
  "Certificates of completion",
  "Admin overview and latest enrollments",
];

export function CourseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [course, setCourse] = useState<CourseDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchCourse(slug, token || undefined)
      .then((res) => {
        setCourse(res.course);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug, token]);

  const handleEnroll = async () => {
    if (!token) {
      navigate("/login", { state: { from: `/courses/${slug}` } });
      return;
    }

    if (!slug) return;
    setEnrolling(true);
    try {
      await enrollCourse(slug, token);
      const refreshed = await fetchCourse(slug, token);
      setCourse(refreshed.course);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-400">Loading course…</div>;
  }

  if (error || !course) {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error || "Course not found"}
      </div>
    );
  }

  const locked = course.isPremium && course.locked;

  return (
    <div className="space-y-10">
      <SectionHeader eyebrow="Course" title={course.title} description={course.summary} />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 shadow-lg shadow-brand/10 lg:col-span-2">
          <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.25em] text-slate-400">
            <span className="rounded-full bg-white/5 px-3 py-1">{course.category}</span>
            <span className="rounded-full bg-white/5 px-3 py-1">{course.level}</span>
            <span className="rounded-full bg-white/5 px-3 py-1">{course.delivery}</span>
          </div>
          <p className="mt-4 text-slate-200">{course.description}</p>
          {course.youtubeId ? (
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              <div className="relative aspect-video">
                {locked ? (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70">
                    <div className="space-y-3 text-center">
                      <Lock className="mx-auto h-8 w-8 text-brand" />
                      <p className="text-sm text-slate-200">Login and enroll to unlock the video</p>
                      <button
                        onClick={handleEnroll}
                        disabled={enrolling}
                        className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:opacity-60"
                      >
                        {enrolling ? "Enrolling…" : "Unlock course"}
                      </button>
                    </div>
                  </div>
                ) : null}
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube.com/embed/${course.youtubeId}`}
                  title={course.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-300">{course.isPremium ? "Premium track" : "Free track"}</p>
              {course.isPremium ? <Crown className="text-brand" size={18} /> : <Shield className="text-brand" size={18} />}
            </div>
            <h3 className="mt-2 text-2xl font-semibold text-white">
              {course.isPremium ? (course.price ? `$${course.price}` : "Premium") : "Free"}
            </h3>
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="mt-4 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:opacity-60"
            >
              {course.isEnrolled ? "Continue course" : enrolling ? "Enrolling…" : "Enroll now"}
            </button>
            {!user ? (
              <p className="mt-3 text-xs text-slate-400">Create an account to save progress.</p>
            ) : (
              <p className="mt-3 text-xs text-slate-400">Logged in as {user.email}. Enrollment is instant.</p>
            )}
          </div>
          {course.isPremium ? (
            <div className="glass rounded-2xl p-5">
              <h4 className="flex items-center gap-2 font-semibold text-white">
                <Crown size={16} className="text-brand" />
                Premium includes
              </h4>
              <div className="mt-3 space-y-2 text-sm text-slate-200">
                {premiumIncludes.map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <Play size={14} className="text-brand" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {course.practicalGuide ? (
            <div className="glass rounded-2xl p-5">
              <h4 className="font-semibold text-white">Practical guide</h4>
              <p className="mt-2 text-sm text-slate-300">{course.practicalGuide}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeader
          eyebrow="Modules"
          title="Modules and drills"
          description="Video walkthroughs and practical exercises ready for your next tabletop or engineering sprint."
        />
        <div className="grid gap-3">
          {course.modules.map((module) => (
            <div
              key={module.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-4 md:flex-row md:items-center"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Step {module.order}</p>
                <p className="text-lg font-semibold text-white">{module.title}</p>
                <p className="text-sm text-slate-300">
                  {module.locked ? "Login to unlock this module." : module.content}
                </p>
              </div>
              {module.videoId ? (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-200">
                  <Play size={16} className="text-brand" />
                  {module.videoId}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
