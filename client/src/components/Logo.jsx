import logoDark from "../assets/logo_vistudio.png";
import logoTransparent from "../assets/logo_vistudio_transparent.png";

export default function Logo({ size = "medium", showText = true, dark = false }) {
  const sizeClasses = {
    small: "h-10 w-auto",
    medium: "h-12 w-auto",
    large: "h-16 w-auto"
  };

  const titleClasses = {
    small: "text-sm",
    medium: "text-base",
    large: "text-xl"
  };

  return (
    <div className="flex items-center gap-3">
      <img
        src={dark ? logoDark : logoTransparent}
        alt="Virtual Intelligence Studio Logo"
        className={`${sizeClasses[size] || sizeClasses.medium} shrink-0 object-contain`}
      />

      {showText && (
        <div className="min-w-0 leading-tight">
          <p className={`${titleClasses[size] || titleClasses.medium} font-extrabold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
            VI Studio
          </p>
          <p className={`text-[11px] font-semibold uppercase tracking-wide ${dark ? "text-sky-300" : "text-blue-700"}`}>
            Solar EPC Mgmt
          </p>
        </div>
      )}
    </div>
  );
}
