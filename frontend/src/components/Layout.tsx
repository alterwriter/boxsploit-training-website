import { Crown, LogOut, ShieldCheck, Sparkles, User, UserPlus } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavButton({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-2 text-sm font-medium transition ${
          isActive ? "text-brand" : "text-slate-300 hover:text-white"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/20 text-brand">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Boxsploit</p>
              <p className="font-display text-lg font-semibold text-white">Training Labs</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-2 md:flex">
            <NavButton to="/" label="Home" />
            <NavButton to="/courses" label="Courses" />
            <NavButton to="/premium" label="Premium" />
            {user?.role === "ADMIN" ? <NavButton to="/admin" label="Admin" /> : null}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Logged in</p>
                  <p className="flex items-center gap-2 font-medium">
                    <User size={14} />
                    {user.name}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:border-brand hover:text-brand"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:border-brand"
                >
                  <User size={16} />
                  Login
                </Link>
                <Link
                  to="/premium"
                  className="hidden items-center gap-2 rounded-xl border border-brand/50 bg-brand/10 px-3 py-2 text-sm font-semibold text-brand transition hover:-translate-y-0.5 hover:bg-brand/20 md:flex"
                >
                  <Crown size={16} />
                  Premium
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-brand/30 transition hover:bg-emerald-300"
                >
                  <UserPlus size={16} />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-transparent" />
        <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>
      </main>

      <footer className="border-t border-white/5 bg-slate-950/70 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Sparkles size={16} className="text-brand" />
            Purpose-built labs for defenders and builders.
          </div>
          <div className="text-sm text-slate-500">
            © {new Date().getFullYear()} Boxsploit Training Labs. Crafted for rapid skill growth.
          </div>
        </div>
      </footer>
    </div>
  );
}
