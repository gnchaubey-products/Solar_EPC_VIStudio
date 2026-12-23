import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";
import viLogo from "../assets/vi-studio-logo.png";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@vistudio.com", pass: "admin123" },
  { label: "Operations", email: "ops@vistudio.com", pass: "ops123" },
  { label: "BDM", email: "bdm@vistudio.com", pass: "bdm123" }
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("solarRememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);

      if (rememberMe) {
        localStorage.setItem("solarRememberedEmail", email.trim());
      } else {
        localStorage.removeItem("solarRememberedEmail");
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="VI STUDIO · SOLAR EPC"
      title="Intelligent solar operations, unified."
      subtitle="Manage leads, solar EPC projects, DISCOM inspections, stock, expenses, invoices, and subsidies from one smart dashboard."
    >
      <div className="rounded-3xl border border-[#dce4f2] bg-white p-8 shadow-xl shadow-blue-900/[0.06] ring-1 ring-slate-100">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 rounded-2xl bg-gradient-to-br from-sky-50 via-blue-50 to-violet-50 p-3 ring-1 ring-blue-100">
            <img src={viLogo} alt="VI Studio" className="h-12 w-auto object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sign in to VI Studio</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your <span className="font-semibold text-blue-700">VI-Solar-Mgmt</span> workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="login-email"
                className="input py-3 pl-11 pr-4"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vistudio.com"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="login-password"
                className="input py-3 pl-11 pr-11"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-blue-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-blue-700 transition hover:text-violet-700">
              Forgot password?
            </Link>
          </div>

          {error ? (
            <div role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex w-full items-center justify-center gap-2 py-3 text-sm disabled:opacity-70"
          >
            {submitting ? "Signing in..." : "Sign In"}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Quick demo access */}
        <div className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-50/70 to-violet-50/60 p-3.5">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-800">
            <ShieldCheck size={14} /> Quick Demo Access (Click to fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => {
                  setEmail(acct.email);
                  setPassword(acct.pass);
                  setError("");
                }}
                className="rounded-xl border border-blue-200/80 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-violet-400 hover:bg-violet-50 hover:text-violet-800"
              >
                {acct.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Or use legacy accounts: <code className="rounded bg-white px-1 py-0.5 text-[10px]">admin@solar.com</code> / <code className="rounded bg-white px-1 py-0.5 text-[10px]">admin123</code>
          </p>
        </div>

        <div className="mt-5 text-center text-sm text-slate-600">
          <p>
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-blue-700 transition hover:text-violet-700">
              Create account
            </Link>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 px-4 py-2.5 text-center text-xs text-blue-900 ring-1 ring-blue-200/80">
          <CheckCircle2 size={15} className="flex-shrink-0 text-blue-700" />
          <span>Secured by <span className="font-semibold">Virtual Intelligence Studio</span></span>
        </div>
      </div>
    </AuthShell>
  );
}
