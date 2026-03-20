import { useField } from "formik";

export default function CheckboxField({
  name,
  label,
  required = false,
}: {
  name: string;
  label: string;
  required?: boolean;
}) {
  const [field, meta, helpers] = useField({ name, type: "checkbox" });
  const isError = meta.touched && !!meta.error;

  return (
    <div>
      <label className="flex items-center">
        <input
          type="checkbox"
          checked={!!field.value}
          onChange={(e) => helpers.setValue(e.target.checked)}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <span className="ml-2 text-sm text-gray-700">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
      </label>
      {isError ? <div className="mt-1 text-xs text-red-600">{meta.error}</div> : null}
    </div>
  );
}