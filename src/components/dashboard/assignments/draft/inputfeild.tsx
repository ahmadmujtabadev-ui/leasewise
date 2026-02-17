import { INPUT_BASE_CLASS } from "@/constants/assignment/draft";

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;

  // ✅ new
  numericOnly?: boolean;
  maxLength?: number;
}

/**
 * Reusable input field component
 */
export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  numericOnly = false,
  maxLength,
}) => {
  return (
    <div>
      <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
        {label}
      </label>

      <input
        type={numericOnly ? "text" : type} // ✅ keep text to preserve leading zeros
        inputMode={numericOnly ? "numeric" : undefined}
        pattern={numericOnly ? "[0-9]*" : undefined}
        maxLength={maxLength}
        className={`${INPUT_BASE_CLASS} text-[13px]`}
        value={value}
        onChange={(e) => {
          const next = e.target.value;

          if (numericOnly) {
            // ✅ allow only digits
            const digits = next.replace(/\D/g, "");
            onChange(digits);
            return;
          }

          onChange(next);
        }}
        placeholder={placeholder}
      />
    </div>
  );
};
