import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { verifyEmail } from "../lib/api";

export function VerifyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { applyAuth } = useAuth();
  const [status, setStatus] = useState<"pending" | "success" | "error">("pending");
  const [message, setMessage] = useState("Verifying your email…");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }

    verifyEmail(token)
      .then((res) => {
        applyAuth(res);
        setStatus("success");
        setMessage("Email verified! Redirecting to courses…");
        setTimeout(() => navigate("/courses"), 1200);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message || "Verification failed.");
      });
  }, [location.search]);

  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-xl shadow-brand/10">
      <h2 className="font-display text-2xl font-semibold text-white">Verify email</h2>
      <p className="text-sm text-slate-300">{message}</p>
      {status === "error" ? (
        <Link to="/login" className="text-sm font-semibold text-brand hover:text-emerald-300">
          Back to login
        </Link>
      ) : null}
    </div>
  );
}
