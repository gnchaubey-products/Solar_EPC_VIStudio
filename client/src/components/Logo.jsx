import viLogo from "../assets/vi-studio-logo.png";

export default function Logo({ size = "medium", showText = true, dark = false }) {
  const sizeClasses = {
    small: "h-9 w-auto",
    medium: "h-11 w-auto",
    large: "h-16 w-auto"
  };

  const titleClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-xl"
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`shrink-0 rounded-xl bg-white p-1 shadow-sm ring-1 ${dark ? "ring-sky-400/40" : "ring-blue-100"}`}>
        <img
          src={viLogo}
          alt="Virtual Intelligence Studio Logo"
          className={`${sizeClasses[size] || sizeClasses.medium} object-contain`}
        />
      </div>

      {showText && (
        <div className="min-w-0 leading-tight">
          <p className={`${titleClasses[size] || titleClasses.medium} font-extrabold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
            VI Studio
          </p>
          <p className={`text-[11px] font-semibold tracking-wide uppercase ${dark ? "text-sky-300" : "text-blue-700"}`}>
            Solar EPC Mgmt
          </p>
        </div>
      )}
    </div>
  );
}
