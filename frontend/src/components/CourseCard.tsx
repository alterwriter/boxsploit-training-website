import { BadgeCheck, Crown, Lock, Play, ShieldHalf } from "lucide-react";
import { Link } from "react-router-dom";
import type { CourseListItem } from "../types";

type Props = {
  course: CourseListItem;
  compact?: boolean;
};

export function CourseCard({ course, compact = false }: Props) {
  const priceLabel = course.isPremium
    ? course.price
      ? `$${course.price}`
      : "Premium"
    : "Free";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-white/5 transition hover:-translate-y-1 hover:border-brand/60 hover:shadow-2xl hover:shadow-brand/20">
      <div className={`${compact ? "h-36" : "h-44"} relative overflow-hidden`}>
        {course.coverImage ? (
          <img
            src={course.coverImage}
            alt={course.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-slate-900">
            <ShieldHalf className="h-8 w-8 text-brand" />
          </div>
        )}
        <div className="absolute left-4 top-4 flex gap-2 text-xs font-semibold uppercase tracking-wide">
          <span className="rounded-full bg-black/60 px-3 py-1 text-brand">{course.level}</span>
          <span className="rounded-full bg-black/60 px-3 py-1 text-white">{course.delivery}</span>
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
          {course.isPremium ? <Crown size={14} className="text-brand" /> : <Play size={14} className="text-brand" />}
          {course.isPremium ? "Premium" : "Free"}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
          <BadgeCheck size={14} className="text-brand" />
          {course.category}
        </div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-white">{course.title}</h3>
          {course.isEnrolled ? (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase text-emerald-200">
              Enrolled
            </span>
          ) : null}
        </div>
        <p className="text-sm text-slate-300">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand">
            {course.isPremium ? <Lock size={16} /> : <Play size={16} />}
            <span>{priceLabel}</span>
          </div>
          <Link
            to={`/courses/${course.slug}`}
            className="rounded-xl border border-brand/50 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand hover:text-slate-900"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}
