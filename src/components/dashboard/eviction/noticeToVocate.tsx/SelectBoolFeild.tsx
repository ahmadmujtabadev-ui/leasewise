import { useField } from "formik";

export default function SelectBoolField({ name, label }: { name: string; label: string }) {
  const [field, , helpers] = useField<boolean>(name);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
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
