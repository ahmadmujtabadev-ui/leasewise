import { INPUT_BASE_CLASS } from "@/constants/assignment/draft";

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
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
}) => {
  return (
    <div>
      <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        className={`${INPUT_BASE_CLASS} text-[13px]`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
};