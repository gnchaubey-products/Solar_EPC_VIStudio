import { Bell, Search, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

export default function Header({ onMenuClick = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const roleLabelMap = {
    admin: "ADMIN",
    operations: "OPERATIONS",
    bdm: "BDM"
  };

  const roleBadgeClassMap = {
    admin: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
    operations: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    bdm: "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
  };

  const roleLabel = roleLabelMap[user?.role] || user?.role?.toUpperCase() || "ADMIN";
  const roleBadgeClass = roleBadgeClassMap[user?.role] || "bg-blue-50 text-blue-700 ring-1 ring-blue-200";

  const shortcuts = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Leads", to: "/leads" },
    { label: "Projects", to: "/projects" },
    { label: "Customers", to: "/customers" },
    { label: "Inspections", to: "/inspection-form" },
    { label: "Stock", to: "/stock" },
    { label: "Expenses", to: "/expenses" },
    { label: "Invoices", to: "/invoices" },
    { label: "Team", to: "/team" },
    { label: "Settings", to: "/settings" }
  ];

  const filteredShortcuts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return shortcuts.slice(0, 6);
    return shortcuts.filter((item) => item.label.toLowerCase().includes(normalized)).slice(0, 8);
  }, [query]);

  const handleSearchKeyDown = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (!filteredShortcuts.length) return;
    navigate(filteredShortcuts[0].to);
    setQuery("");
  };

  const displayName = user?.name || "VI Studio Admin";

  return (
    <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#dce4f2] bg-white p-4 shadow-md shadow-blue-900/[0.04] ring-1 ring-slate-100 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="shrink-0">
          {user?.logo ? (
            <div className="flex items-center justify-center rounded-xl bg-slate-50 p-2 ring-1 ring-blue-100">
              <img src={user.logo} alt="Company logo" className="h-10 max-w-xs object-contain" />
            </div>
          ) : (
            <Logo size="medium" showText={true} />
          )}
        </div>

        <button
          type="button"
          onClick={onMenuClick}
          className="mt-1 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-blue-50 md:hidden"
          aria-label="Open navigation drawer"
        >
          <span className="flex flex-col gap-1">
            <span className="block h-0.5 w-5 rounded-full bg-slate-700" />
            <span className="block h-0.5 w-5 rounded-full bg-slate-700" />
            <span className="block h-0.5 w-5 rounded-full bg-slate-700" />
          </span>
        </button>

        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">
            VI Studio · Solar EPC Operations Hub
          </p>
          <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl xl:text-2xl">
            Welcome back, {displayName}
          </h2>
          <p className="mt-0.5 truncate text-xs font-medium text-slate-500 sm:text-sm">
            Company: {user?.company || "Virtual Intelligence Studio"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 xl:flex-nowrap">
        <div className="relative w-full min-w-[180px] sm:w-56 xl:w-60">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search pages, projects, customers..."
            aria-label="Search"
          />
          {query ? (
            <div className="absolute right-0 top-[calc(100%+6px)] z-20 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {filteredShortcuts.length ? (
                filteredShortcuts.map((item) => (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setQuery("");
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    {item.label}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-slate-500">No matches</p>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold tracking-wide ${roleBadgeClass}`}>
            <UserRound size={15} />
            {roleLabel}
          </div>
          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-violet-600 ring-2 ring-white" />
          </button>
          <button type="button" onClick={logout} className="btn-secondary whitespace-nowrap">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
