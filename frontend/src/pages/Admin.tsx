import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import {
  deleteCourse,
  deleteUser,
  fetchAdminOverview,
  fetchAdminUsers,
  fetchCourses,
  updateUserRole,
} from "../lib/api";
import type { AdminOverview, CourseListItem, User } from "../types";

const emptyModule = { title: "", content: "", order: 1, videoId: "" };

export function AdminPage() {
  const { user, token } = useAuth();
  const [tab, setTab] = useState<"overview" | "courses" | "users">("overview");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [courseList, setCourseList] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    id: "",
    title: "",
    slug: "",
    summary: "",
    description: "",
    category: "Security",
    level: "Intermediate",
    isPremium: true,
    price: 199,
    delivery: "VIDEO" as "VIDEO" | "PRACTICAL" | "HYBRID",
    youtubeId: "",
    practicalGuide: "",
    coverImage: "",
    modules: [{ ...emptyModule }],
  });
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    Promise.all([fetchAdminOverview(token), fetchAdminUsers(token), fetchCourses({ token })])
      .then(([ov, usersRes, coursesRes]) => {
        setOverview(ov);
        setUsers(usersRes.users);
        setCourseList(coursesRes.courses);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [token]);

  const updateModule = (index: number, field: string, value: string | number) => {
    setForm((prev) => {
      const nextModules = [...prev.modules];
      nextModules[index] = { ...nextModules[index], [field]: value };
      return { ...prev, modules: nextModules };
    });
  };

  const addModule = () =>
    setForm((prev) => ({
      ...prev,
      modules: [...prev.modules, { ...emptyModule, order: prev.modules.length + 1 }],
    }));

  const editCourse = (course: CourseListItem) => {
    setForm((prev) => ({
      ...prev,
      id: course.id,
      title: course.title,
      slug: course.slug,
      summary: course.summary,
      description: course.summary,
      category: course.category,
      level: course.level,
      isPremium: course.isPremium,
      price: course.price || 0,
      delivery: course.delivery,
      youtubeId: "",
      practicalGuide: "",
      coverImage: course.coverImage || "",
      modules: [{ ...emptyModule, order: 1 }],
    }));
    setTab("courses");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Creation/updates disabled per security concern; allow delete-only.
    setError("Course creation/updates are disabled. Use delete only.");
  };

  const handleRoleChange = async (id: string, role: "USER" | "ADMIN") => {
    if (!token) return;
    try {
      const res = await updateUserRole(id, role, token);
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Delete this course? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await deleteCourse(id, token);
      setCourseList((prev) => prev.filter((c) => c.id !== id));
      if (form.id === id) {
        setForm({
          id: "",
          title: "",
          slug: "",
          summary: "",
          description: "",
          category: "Security",
          level: "Intermediate",
          isPremium: true,
          price: 199,
          delivery: "VIDEO",
          youtubeId: "",
          practicalGuide: "",
          coverImage: "",
          modules: [{ ...emptyModule }],
        });
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await deleteUser(id, token);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  const premiumCourses = useMemo(() => courseList.filter((c) => c.isPremium), [courseList]);
  const freeCourses = useMemo(() => courseList.filter((c) => !c.isPremium), [courseList]);

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="Admin"
        title="Admin console"
        description="Manage courses, modules, and user access from one place."
      />
      <div className="flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-white/5 p-2 text-sm font-semibold">
        {["overview", "courses", "users"].map((key) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`rounded-xl px-4 py-2 transition ${
              tab === key ? "bg-brand text-slate-900" : "text-white hover:border-brand/60"
            }`}
          >
            {key === "overview" ? "Overview" : key === "courses" ? "Courses" : "Users"}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <OverviewTab overview={overview} loading={loading} />
      ) : null}

      {tab === "courses" ? (
        <CoursesTab
          form={form}
          setForm={setForm}
          premiumCourses={premiumCourses}
          freeCourses={freeCourses}
          addModule={addModule}
          updateModule={updateModule}
          editCourse={editCourse}
          handleSubmit={handleSubmit}
          handleDeleteCourse={handleDeleteCourse}
          error={error}
          deletingId={deletingId}
          courseDisabled
        />
      ) : null}

      {tab === "users" ? (
        <UsersTab
          users={users}
          loading={loading}
          onChangeRole={handleRoleChange}
          onDeleteUser={handleDeleteUser}
          deletingId={deletingId}
          currentUserId={user.id}
        />
      ) : null}
    </div>
  );
}

function OverviewTab({ overview, loading }: { overview: AdminOverview | null; loading: boolean }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <StatCard label="Users" value={overview?.stats.users ?? 0} />
      <StatCard label="Courses" value={overview?.stats.courses ?? 0} />
      <StatCard label="Enrollments" value={overview?.stats.enrollments ?? 0} />
      <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Latest enrollments</p>
        {loading ? (
          <p className="mt-2 text-sm text-slate-400">Loading…</p>
        ) : (
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {overview?.latestEnrollments.map((item) => (
              <div key={item.id} className="rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-sm text-slate-200">
                <p className="font-semibold text-white">{item.course.title}</p>
                <p className="text-slate-400">{item.user.email}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CoursesTab({
  form,
  setForm,
  premiumCourses,
  freeCourses,
  addModule,
  updateModule,
  editCourse,
  handleSubmit,
  handleDeleteCourse,
  error,
  deletingId,
  courseDisabled = false,
}: {
  form: any;
  setForm: any;
  premiumCourses: CourseListItem[];
  freeCourses: CourseListItem[];
  addModule: () => void;
  updateModule: (index: number, field: string, value: string | number) => void;
  editCourse: (course: CourseListItem) => void;
  handleSubmit: (e: React.FormEvent) => void;
  error: string | null;
  handleDeleteCourse: (id: string) => void;
  deletingId: string | null;
  courseDisabled?: boolean;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-1">
        <h3 className="font-semibold text-white">Existing courses</h3>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs uppercase tracking-[0.25em] text-brand">Premium</p>
          <div className="space-y-2">
            {premiumCourses.map((course) => (
              <button
                key={course.id}
                onClick={() => editCourse(course)}
                className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-left text-sm text-white hover:border-brand"
              >
                <span>{course.title}</span>
                <div className="hidden gap-2 text-xs group-hover:flex">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCourse(course.id);
                    }}
                    className="rounded-lg border border-red-500/40 px-2 py-1 text-red-200 hover:bg-red-500/10"
                  >
                    {deletingId === course.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Free</p>
          <div className="space-y-2">
            {freeCourses.map((course) => (
              <button
                key={course.id}
                onClick={() => editCourse(course)}
                className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-left text-sm text-white hover:border-brand"
              >
                <span>{course.title}</span>
                <div className="hidden gap-2 text-xs group-hover:flex">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCourse(course.id);
                    }}
                    className="rounded-lg border border-red-500/40 px-2 py-1 text-red-200 hover:bg-red-500/10"
                  >
                    {deletingId === course.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 lg:col-span-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-brand">Course management (delete only)</p>
            <h3 className="font-display text-2xl font-semibold text-white">Course builder</h3>
            {courseDisabled ? (
              <p className="text-xs text-slate-400">
                Creation/updates are disabled for security; use delete actions on the left.
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="flex items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={form.isPremium}
                onChange={(e) => setForm((prev: any) => ({ ...prev, isPremium: e.target.checked }))}
                disabled={courseDisabled}
              />
              Premium course
            </label>
          </div>
        </div>
        {error ? (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Field label="Title" value={form.title} onChange={(value) => setForm((prev: any) => ({ ...prev, title: value }))} />
            <Field label="Slug" value={form.slug} onChange={(value) => setForm((prev: any) => ({ ...prev, slug: value }))} disabled={courseDisabled} />
            <Field
              label="Category"
              value={form.category}
              onChange={(value) => setForm((prev: any) => ({ ...prev, category: value }))}
              disabled={courseDisabled}
            />
            <Field label="Level" value={form.level} onChange={(value) => setForm((prev: any) => ({ ...prev, level: value }))} disabled={courseDisabled} />
          </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field
            label="Summary"
            textarea
            value={form.summary}
            onChange={(value) => setForm((prev: any) => ({ ...prev, summary: value }))}
            disabled={courseDisabled}
          />
          <Field
            label="Description"
            textarea
            value={form.description}
            onChange={(value) => setForm((prev: any) => ({ ...prev, description: value }))}
            disabled={courseDisabled}
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Field
            label="Delivery"
            value={form.delivery}
            onChange={(value) =>
              setForm((prev: any) => ({ ...prev, delivery: value as "VIDEO" | "PRACTICAL" | "HYBRID" }))
            }
            disabled={courseDisabled}
          />
          <Field
            label="YouTube ID"
            value={form.youtubeId}
            onChange={(value) => setForm((prev: any) => ({ ...prev, youtubeId: value }))}
            disabled={courseDisabled}
          />
          <Field
            label="Cover image URL"
            value={form.coverImage}
            onChange={(value) => setForm((prev: any) => ({ ...prev, coverImage: value }))}
            disabled={courseDisabled}
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field
            label="Practical guide"
            textarea
            value={form.practicalGuide}
            onChange={(value) => setForm((prev: any) => ({ ...prev, practicalGuide: value }))}
            disabled={courseDisabled}
          />
          {form.isPremium ? (
            <Field
              label="Price (USD)"
              value={String(form.price ?? "")}
              onChange={(value) => setForm((prev: any) => ({ ...prev, price: Number(value) }))}
              disabled={courseDisabled}
            />
          ) : null}
        </div>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-white">Modules</h4>
            <button
              type="button"
              onClick={addModule}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:border-brand/60 disabled:opacity-50"
              disabled={courseDisabled}
            >
              Add module
            </button>
          </div>
          {form.modules.map((module: any, index: number) => (
            <div key={index} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.25em] text-slate-400">
                <span>Module {index + 1}</span>
                <span>Order</span>
              </div>
              <input
                type="number"
                min={1}
                value={module.order}
                onChange={(e) => updateModule(index, "order", Number(e.target.value))}
                className="mt-1 w-20 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-sm text-white"
                disabled={courseDisabled}
              />
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <input
                  placeholder="Module title"
                  value={module.title}
                  onChange={(e) => updateModule(index, "title", e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
                  disabled={courseDisabled}
                />
                <input
                  placeholder="Video ID (optional)"
                  value={module.videoId}
                  onChange={(e) => updateModule(index, "videoId", e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
                  disabled={courseDisabled}
                />
              </div>
              <textarea
                placeholder="Module content"
                value={module.content}
                onChange={(e) => updateModule(index, "content", e.target.value)}
                className="mt-3 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
                rows={3}
                disabled={courseDisabled}
              />
            </div>
          ))}
        </div>
                <button
          type="submit"
          disabled={courseDisabled}
          className="mt-6 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:opacity-60"
        >
          Save course (disabled)
        </button>
      </form>
    </div>
  );
}

function UsersTab({
  users,
  loading,
  onChangeRole,
  onDeleteUser,
  deletingId,
  currentUserId,
}: {
  users: User[];
  loading: boolean;
  onChangeRole: (id: string, role: "USER" | "ADMIN") => void;
  onDeleteUser: (id: string) => void;
  deletingId: string | null;
  currentUserId: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Users</h3>
        {loading ? <p className="text-sm text-slate-400">Loading…</p> : null}
      </div>
      <div className="mt-3 space-y-2">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <div>
              <p className="font-semibold text-white">{u.name || u.email}</p>
              <p className="text-xs text-slate-400">{u.email}</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <select
                value={u.role}
                onChange={(e) => onChangeRole(u.id, e.target.value as "USER" | "ADMIN")}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
              >
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
              </select>
              {u.id !== currentUserId ? (
                <button
                  onClick={() => onDeleteUser(u.id)}
                  className="rounded-lg border border-red-500/40 px-2 py-1 text-xs text-red-200 hover:bg-red-500/10"
                >
                  {deletingId === u.id ? "Deleting…" : "Delete"}
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  textarea,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium text-slate-200">
      <span>{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-brand disabled:opacity-50"
          disabled={disabled}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-brand disabled:opacity-50"
          disabled={disabled}
        />
      )}
    </label>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
      <p className="text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

