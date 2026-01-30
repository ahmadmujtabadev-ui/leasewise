import React from "react";
import { Field, ErrorMessage } from "formik";

export function PartyField({
  label,
  name,
  type,
  placeholder,
  required
}: {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  required?:string
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        {label} <span className="text-red-500">{required}</span>
      </label>
      <Field
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      <ErrorMessage name={name} component="div" className="text-red-500 text-sm mt-1" />
    </div>
  );
}
