import { Check } from "lucide-react";
import { TASK_COLORS } from "../../constants/task.constants";

export default function ColorPicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-5 text-sm font-semibold">
        Card Color
      </legend>

      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        {TASK_COLORS.map((color) => {
          const selected =
            value?.toUpperCase() === color.value;

          return (
            <button
              key={color.value}
              type="button"
              onClick={() => onChange(color.value)}
              aria-label={color.name}
              aria-pressed={selected}
              title={color.name}
              style={{ backgroundColor: color.value }}
              className={`flex h-9 w-9 items-center justify-center rounded-full border border-black/5 shadow-sm transition-transform hover:scale-110 sm:h-10 sm:w-10 ${
                selected
                  ? "ring-2 ring-primary ring-offset-3"
                  : ""
              }`}
            >
              {selected && (
                <Check size={18} className="text-gray-800" />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}