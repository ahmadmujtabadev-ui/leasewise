/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import type { FormikProps } from "formik";
import { getIn } from "formik";
import { errorClass, inputClass, labelClass } from "./utils";

type NamePath = string;

export function fieldError<T>(formik: FormikProps<T>, name: NamePath) {
  const touched = getIn(formik.touched as any, name);
  const err = getIn(formik.errors as any, name);
  return touched && err ? String(err) : "";
}

export function TextInput<T>({
  formik,
  name,
  label,
  placeholder,
  type = "text",
  disabled,
}: {
  formik: FormikProps<T>;
  name: NamePath;
  label: string;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  const err = fieldError(formik, name);
  const value = (getIn(formik.values as any, name) ?? "") as string;

  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={name}
        type={type}
        value={value}
        disabled={disabled}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}

export function TextArea<T>({
  formik,
  name,
  label,
  placeholder,
  disabled,
}: {
  formik: FormikProps<T>;
  name: NamePath;
  label: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const err = fieldError(formik, name);
  const value = (getIn(formik.values as any, name) ?? "") as string;

  return (
    <div>
      <div className={labelClass}>{label}</div>
      <textarea
        name={name}
        value={value}
        disabled={disabled}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={`${inputClass} min-h-[80px]`}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}

export function DateInput<T>({
  formik,
  name,
  label,
  min,
  max,
  onValueChange,
  disabled,
}: {
  formik: FormikProps<T>;
  name: NamePath;
  label: string;
  min?: string;
  max?: string;
  onValueChange?: (v: string) => void;
  disabled?: boolean;
}) {
  const err = fieldError(formik, name);
  const value = (getIn(formik.values as any, name) ?? "") as string;

  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={name}
        type="date"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => {
          const v = e.target.value;
          formik.setFieldValue(name, v);
          onValueChange?.(v);
        }}
        onBlur={formik.handleBlur}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}
