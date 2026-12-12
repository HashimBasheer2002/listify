import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function InputField({
  label,
  type = "text",
  error,
  className = "",
  id,
  icon: Icon,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      )}

      <div
        className={`flex items-center gap-2 border-b transition-colors ${
          error
            ? "border-danger"
            : "border-[#bdbdbd] focus-within:border-primary dark:border-line dark:focus-within:border-primary"
        }`}
      >
        {Icon && (
          <Icon size={16} className="text-muted" />
        )}

        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-heading outline-none placeholder:text-[#777777] dark:placeholder:text-muted"
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="p-1 text-muted hover:text-heading"
          >
            {showPassword ? (
              <EyeOff size={16} />
            ) : (
              <Eye size={16} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}