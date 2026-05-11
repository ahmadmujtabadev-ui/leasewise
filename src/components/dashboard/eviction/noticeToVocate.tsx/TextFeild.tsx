import { useField } from "formik";

export default function TextField({
  name,
  label,
  type = "text",
  placeholder,
  required = false,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  const [field, meta] = useField(name);
  const isError = meta.touched && !!meta.error;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <input
        {...field}
        type={type}
        placeholder={placeholder}
        className={[
          "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2",
          isError
            ? "border-red-300 focus:ring-red-500"
            : "border-gray-300 focus:ring-blue-500",
        ].join(" ")}
      />

      {isError ? <div className="mt-1 text-xs text-red-600">{meta.error}</div> : null}
    </div>
  );
}