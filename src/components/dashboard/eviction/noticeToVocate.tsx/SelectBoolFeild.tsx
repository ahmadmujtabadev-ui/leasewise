import { useField } from "formik";

export default function SelectBoolField({
  name,
  label,
  required = false,
}: {
  name: string;
  label: string;
  required?: boolean;
}) {
  const [field, , helpers] = useField<boolean>(name);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <select
        value={field.value ? "true" : "false"}
        onChange={(e) => helpers.setValue(e.target.value === "true")}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="false">No</option>
        <option value="true">Yes</option>
      </select>
    </div>
  );
}