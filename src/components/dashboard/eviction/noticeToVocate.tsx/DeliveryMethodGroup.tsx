import { useField } from "formik";
import { DeliveryMethod } from "@/services/evicton/endpoints";

export default function DeliveryMethodGroup() {
  const [field, meta, helpers] = useField<DeliveryMethod[]>("delivery_method");
  const selected = field.value || [];
  const isError = meta.touched && !!meta.error;

  const toggle = (m: DeliveryMethod) => {
    const next = selected.includes(m) ? selected.filter((x) => x !== m) : [...selected, m];
    helpers.setValue(next);
    helpers.setTouched(true);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Delivery Methods <span className="text-red-500">*</span>
      </label>

      <div className="space-y-2">
        {Object.values(DeliveryMethod).map((m) => (
          <label key={m} className="flex items-center">
            <input
              type="checkbox"
              checked={selected.includes(m)}
              onChange={() => toggle(m)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">{m}</span>
          </label>
        ))}
      </div>

      {isError ? <div className="mt-1 text-xs text-red-600">{meta.error as string}</div> : null}
    </div>
  );
}
