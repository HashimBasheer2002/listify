import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "bg-[#f8f9fa] text-black shadow-[0_2px_3px_rgba(0,0,0,0.25)] hover:bg-[#eeeeee]",

  accent:
    "bg-primary text-white hover:bg-primary-hover",

  secondary:
    "border border-line bg-white text-heading hover:bg-slate-50",

  danger:
    "bg-danger text-white hover:bg-red-700",

  ghost:
    "bg-transparent text-muted hover:bg-slate-100",
};

export default function Button({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-8 py-2.5 text-base font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading && (
        <LoaderCircle size={18} className="animate-spin" />
      )}

      {children}
    </button>
  );
}