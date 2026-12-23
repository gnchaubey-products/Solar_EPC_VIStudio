import { BarChart3, Boxes, FileText, LayoutDashboard, Settings, ShieldCheck, Users, Wallet, Target, ClipboardCheck } from "lucide-react";
import { NavLink } from "react-router-dom";
import viLogo from "../assets/vi-studio-logo.png";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: Target },
  { to: "/projects", label: "Projects", icon: BarChart3 },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/inspection-form", label: "Inspections", icon: ClipboardCheck },
  { to: "/stock", label: "Stock", icon: Boxes },
  { to: "/expenses", label: "Expenses", icon: Wallet },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/team", label: "Team", icon: ShieldCheck },
  { to: "/settings", label: "Settings", icon: Settings }
];

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const drawerClasses = mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0";

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation drawer"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#070b1e]/60 backdrop-blur-xs md:hidden"
        />
      ) : null}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-sky-400/15 bg-[#070B1E] text-white shadow-2xl transition-transform duration-300 md:fixed md:z-50 md:h-screen md:w-64 md:max-w-none md:translate-x-0 ${drawerClasses}`}
      >
        {/* Subtle neural cyan-to-violet top glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-sky-500/20 via-violet-600/10 to-transparent" />

        <div className="relative flex items-center justify-between border-b border-white/10 p-5 md:block">
          <div>
            <div className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-3 py-2 shadow-lg shadow-blue-900/40 ring-1 ring-sky-300/40">
              <img
                src={viLogo}
                alt="Virtual Intelligence Studio"
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.28em] text-sky-300">
              VI Studio
            </p>
            <h1 className="mt-1 text-lg font-extrabold tracking-tight text-white">
              Solar EPC Mgmt
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Virtual Intelligence Operations Hub
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/20 px-3 py-1 text-xs font-semibold text-slate-100 md:hidden"
          >
            Close
          </button>
        </div>

        <nav className="relative flex-1 space-y-1 p-4" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-sky-600 via-blue-600 to-violet-600 text-white shadow-lg shadow-blue-900/40 ring-1 ring-white/20"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} className="opacity-95 transition group-hover:scale-105" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="relative border-t border-white/10 px-5 py-4 text-[11px] text-slate-400">
          <p className="font-semibold text-sky-300">VI-Solar-Mgmt</p>
          <p className="mt-0.5">Powered by Virtual Intelligence Studio</p>
        </div>
      </aside>
    </>
  );
}
