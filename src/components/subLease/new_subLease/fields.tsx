"use client";

import React from "react";
import type { FormikProps } from "formik";
import { errorClass, inputClass, labelClass } from "./utils";

export function fieldError<T extends Record<string, any>>(formik: FormikProps<T>, name: keyof T) {
  const touched = formik.touched[name];
  const err = formik.errors[name];
  return touched && err ? String(err) : "";
}

export function TextInput<T extends Record<string, any>>({
  formik,
  name,
  label,
  placeholder,
  type = "text",
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  placeholder?: string;
  type?: string;
}) {
  const err = fieldError(formik, name);
  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={String(name)}
        type={type}
        value={(formik.values[name] ?? "") as string}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}

export function TextArea<T extends Record<string, any>>({
  formik,
  name,
  label,
  placeholder,
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  placeholder?: string;
}) {
  const err = fieldError(formik, name);
  return (
    <div>
      <div className={labelClass}>{label}</div>
      <textarea
        name={String(name)}
        value={(formik.values[name] ?? "") as string}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={`${inputClass} min-h-[80px]`}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}

export function DateInput<T extends Record<string, any>>({
  formik,
  name,
  label,
  min,
  max,
  onValueChange,
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  min?: string;
  max?: string;
  onValueChange?: (v: string) => void;
}) {
  const err = fieldError(formik, name);

  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={String(name)}
        type="date"
        value={(formik.values[name] ?? "") as string}
        min={min}
        max={max}
        onChange={(e) => {
          const v = e.target.value;
          formik.setFieldValue(String(name), v);
          onValueChange?.(v);
        }}
        onBlur={formik.handleBlur}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}
