export default function FloatingActionButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  type = "button",
  form,
}) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="fixed bottom-7 right-7 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#f7f8f9] text-black shadow-[0_2px_3px_rgba(0,0,0,0.22)] transition-all hover:bg-[#eeeeee] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-elevated dark:text-heading dark:shadow-lg dark:ring-1 dark:ring-line dark:hover:bg-hover sm:bottom-10 sm:right-10"
    >
      <Icon
        size={22}
        strokeWidth={2.5}
        className={disabled ? "animate-spin" : ""}
      />
    </button>
  );
}