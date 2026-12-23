import { CheckCircle2, Shield, Zap, Users, BarChart3 } from "lucide-react";
import loginBg from "../assets/login-bg.png";
import viLogo from "../assets/vi-studio-logo.png";

export default function AuthShell({ eyebrow = "VI STUDIO", title, subtitle, children, rightPanelClassName = "max-w-md" }) {
  return (
    <div className="min-h-screen bg-[#f4f7fc]">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT SIDE - VI Studio Cyber-Solar Hero */}
        <section className="relative hidden lg:flex lg:flex-col lg:justify-between overflow-hidden bg-[#070B1E]">
          <div
            className="absolute inset-0 h-full w-full"
            style={{
              backgroundImage: `
                linear-gradient(135deg, rgba(7, 11, 30, 0.88) 0%, rgba(13, 20, 51, 0.78) 45%, rgba(49, 18, 92, 0.86) 100%),
                radial-gradient(circle at 22% 25%, rgba(14, 165, 233, 0.28) 0%, transparent 48%),
                radial-gradient(circle at 78% 72%, rgba(124, 58, 237, 0.30) 0%, transparent 50%),
                url(${loginBg})
              `,
              backgroundSize: "cover, cover, cover, cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat"
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#070B1E]/60 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#070B1E]/90 via-[#070B1E]/40 to-transparent" />

          <div className="relative z-10 space-y-10 px-12 py-14">
            {/* VI Studio Logo & Brand */}
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white px-3 py-2 shadow-xl shadow-blue-900/50 ring-2 ring-sky-400/40">
                <img
                  src={viLogo}
                  alt="Virtual Intelligence Studio Logo"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-white">VI STUDIO</div>
                <div className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-300">
                  Solar EPC Management
                </div>
              </div>
            </div>

            <div className="max-w-2xl">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-sky-300">
                {eyebrow}
              </p>
              <h1 className="mb-5 text-4xl font-black leading-tight tracking-tight text-white xl:text-5xl">
                {title}
              </h1>
              <p className="text-base leading-relaxed text-slate-200 xl:text-lg">{subtitle}</p>
            </div>

            <div className="max-w-lg space-y-3.5">
              <div className="group flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/20">
                  <Shield className="h-4 w-4 text-sky-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Secure &amp; Role-Aware</p>
                  <p className="mt-0.5 text-xs text-slate-300">JWT-backed access for Admin, Operations, and BDM teams.</p>
                </div>
              </div>

              <div className="group flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-500/20">
                  <Zap className="h-4 w-4 text-blue-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Real-time EPC Pipeline</p>
                  <p className="mt-0.5 text-xs text-slate-300">Track proposals, DISCOM inspections, installations, and subsidies live.</p>
                </div>
              </div>

              <div className="group flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/20">
                  <Users className="h-4 w-4 text-violet-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Unified Team Collaboration</p>
                  <p className="mt-0.5 text-xs text-slate-300">Manage leads, customers, stock, expenses, and invoicing in one place.</p>
                </div>
              </div>

              <div className="group flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20">
                  <BarChart3 className="h-4 w-4 text-fuchsia-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Actionable Reports &amp; PDFs</p>
                  <p className="mt-0.5 text-xs text-slate-300">Export GST invoices, inspection reports, and CSV summaries instantly.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 px-12 pb-12">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-sky-300" />
              <div>
                <p className="text-sm font-semibold text-white">Virtual Intelligence Studio</p>
                <p className="mt-0.5 text-xs text-slate-300">Smart EPC operations built for modern solar enterprises.</p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE - Form */}
        <section className="flex flex-col items-center justify-center bg-gradient-to-br from-[#f4f7fc] via-white to-[#ede9fe]/40 px-4 py-12 sm:px-6 lg:px-12">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-blue-100">
              <img src={viLogo} alt="Virtual Intelligence Studio Logo" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">VI Studio</p>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Solar EPC Mgmt</p>
            </div>
          </div>
          <div className={`w-full ${rightPanelClassName}`}>{children}</div>
        </section>
      </div>
    </div>
  );
}
