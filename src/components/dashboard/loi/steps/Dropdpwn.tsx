"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { useFormikContext, ErrorMessage } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { fetchLandlordsAsync, fetchTenantsAsync } from "@/services/auth/partyAsyncThunk";
import { selectParty } from "@/redux/slices/partySlice";
import type { AppDispatch, RootState } from "@/redux/store";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import type { LoggedInUser } from "@/redux/slices/dashboardSlice";

type Props = {
  landlordIdName?: string;
  landlordNameName?: string;
  landlordEmailName?: string;
  tenantIdName?: string;
  tenantNameName?: string;
  tenantEmailName?: string;
  legacyLandlordNameName?: string;
  legacyTenantNameName?: string;
};

type Party = { _id?: string; id?: string; name?: string; fullName?: string; email?: string };
export type PartySlice = { landlords: Party[]; tenants: Party[]; loadingLandlords: boolean; loadingTenants: boolean };

const partyId = (p?: Party) => String(p?._id ?? p?.id ?? "");
const partyName = (p: Party) => (p.name ?? p.fullName ?? "").trim();

/* ─── Email combobox: free-type + suggestions + "Add new" option ─────────── */
const EmailCombobox: React.FC<{
  value: string;
  placeholder?: string;
  loading?: boolean;
  emails: string[];
  addNewLabel: string;
  onChange: (email: string) => void;
  onAddNew: () => void;
  onClose?: () => void;
  disabled?: boolean;
}> = ({ value, placeholder, loading, emails, addNewLabel, onChange, onAddNew, onClose, disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        closeAndCommit();
      }
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open]);

  const filtered = useMemo(() => {
    const s = query.trim().toLowerCase();
    if (!s) return emails;
    return emails.filter((e) => e.toLowerCase().includes(s));
  }, [emails, query]);

  const totalRows = filtered.length + 1; // +1 for "Add new" row

  const commitIdx = (idx: number) => {
    if (idx === filtered.length) {
      onAddNew();
      setOpen(false);
      setQuery("");
      onClose?.();
      return;
    }
    const email = filtered[idx];
    if (email) {
      onChange(email);
      setOpen(false);
      setQuery("");
      onClose?.();
    }
  };

  const closeAndCommit = () => {
    if (open) {
      const typed = query.trim();
      if (typed) onChange(typed);
      setOpen(false);
      setQuery("");
    }
    onClose?.();
  };

  const displayValue = open ? query : value;

  return (
    <div ref={rootRef} className="relative">
      <div
        className={`relative rounded-lg border border-gray-300 ${disabled ? "bg-gray-100" : "bg-white"} focus-within:ring-2 focus-within:ring-blue-500`}
      >
        <input
          ref={inputRef}
          type="email"
          disabled={disabled}
          value={displayValue}
          onChange={(e) => {
            if (!open) setOpen(true);
            setQuery(e.target.value);
            setActive(0);
            onChange(e.target.value);
          }}
          onKeyDown={(e) => {
            if (disabled) return;
            if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
              setOpen(true);
              setQuery(value);
              setTimeout(() => inputRef.current?.focus(), 0);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, totalRows - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              commitIdx(active);
            } else if (e.key === "Escape") {
              closeAndCommit();
            }
          }}
          placeholder={placeholder}
          className="w-full rounded-lg border-none p-3 pr-9 outline-none"
          onClick={() => {
            if (!disabled) {
              setOpen(true);
              setQuery(value);
            }
          }}
          onBlur={() => {
            if (!open) onClose?.();
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle suggestions"
          onClick={() => {
            if (disabled) return;
            if (open) {
              closeAndCommit();
            } else {
              setOpen(true);
              setQuery(value);
              setTimeout(() => inputRef.current?.focus(), 0);
            }
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-gray-100"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {open && !disabled && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {loading ? (
            <div className="p-3 text-sm text-gray-500">Loading...</div>
          ) : (
            <>
              {filtered.length === 0 && query.trim() && (
                <div className="px-3 py-2 text-sm text-gray-400">No matches — press Enter to use typed email</div>
              )}
              {filtered.map((email, idx) => (
                <button
                  key={email}
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); commitIdx(idx); }}
                  onMouseEnter={() => setActive(idx)}
                  className={`block w-full truncate px-3 py-2 text-left text-sm ${active === idx ? "bg-blue-50" : ""}`}
                >
                  {email}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); commitIdx(filtered.length); }}
                onMouseEnter={() => setActive(filtered.length)}
                className={`flex w-full items-center gap-2 border-t border-gray-100 px-3 py-2 text-left text-sm font-medium text-violet-600 ${active === filtered.length ? "bg-violet-50" : ""}`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-violet-100 text-violet-600 text-xs">+</span>
                {addNewLabel}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── New-party inline email input (name is already above) ──────────────── */
const NewPartyEmailInput: React.FC<{
  label: string;
  emailPlaceholder: string;
  emailValue: string;
  onEmailChange: (v: string) => void;
  onCancel: () => void;
}> = ({ label, emailPlaceholder, emailValue, onEmailChange, onCancel }) => (
  <div className="rounded-lg border border-violet-200 bg-violet-50 p-3 space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold text-violet-700">New {label}</span>
      <button
        type="button"
        onClick={onCancel}
        className="text-xs text-gray-400 hover:text-gray-600 underline"
      >
        Cancel
      </button>
    </div>
    <input
      type="email"
      placeholder={emailPlaceholder}
      value={emailValue}
      onChange={(e) => onEmailChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-violet-400 focus:border-transparent bg-white"
    />
  </div>
);

/* ─── PartyDropdowns ─────────────────────────────────────────────────────── */
export const PartyDropdowns: React.FC<Props> = ({
  landlordIdName = "landlordId",
  landlordNameName = "landlordName",
  landlordEmailName = "landlordEmail",
  tenantIdName = "tenantId",
  tenantNameName = "tenantName",
  tenantEmailName = "tenantEmail",
  legacyLandlordNameName = "landloardName",
  legacyTenantNameName = "tenentName",
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { landlords, tenants, loadingLandlords, loadingTenants } = useSelector(selectParty) as PartySlice;
  const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  const { values, setFieldValue, setFieldTouched } =
    useFormikContext<Record<string, string | number | boolean | undefined>>();

  const [addingNewLandlord, setAddingNewLandlord] = useState(false);
  const [addingNewTenant, setAddingNewTenant] = useState(false);

  /* load lists + current user */
  useEffect(() => {
    dispatch(fetchLandlordsAsync());
    dispatch(fetchTenantsAsync());
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  /* unique landlord emails */
  const landlordEmails = useMemo(() => {
    const seen = new Set<string>();
    const arr: string[] = [];
    (landlords || []).forEach((l) => {
      const e = (l.email ?? "").trim();
      if (e && !seen.has(e.toLowerCase())) { seen.add(e.toLowerCase()); arr.push(e); }
    });
    return arr;
  }, [landlords]);

  /* unique tenant emails */
  const tenantEmails = useMemo(() => {
    const seen = new Set<string>();
    const arr: string[] = [];
    (tenants || []).forEach((t) => {
      const e = (t.email ?? "").trim();
      if (e && !seen.has(e.toLowerCase())) { seen.add(e.toLowerCase()); arr.push(e); }
    });
    return arr;
  }, [tenants]);

  /* selected existing landlord by email */
  const selectedExistingLandlord = useMemo(() => {
    const email = String(values?.[landlordEmailName] ?? "").trim().toLowerCase();
    if (!email) return undefined;
    return landlords.find((l) => (l.email ?? "").trim().toLowerCase() === email);
  }, [landlords, values, landlordEmailName]);

  /* sync landlord id/name when matched */
  useEffect(() => {
    if (addingNewLandlord) return;
    if (selectedExistingLandlord) {
      const id = partyId(selectedExistingLandlord);
      const name = partyName(selectedExistingLandlord);
      if (values[landlordIdName] !== id) setFieldValue(landlordIdName, id);
      if (values[landlordNameName] !== name) setFieldValue(landlordNameName, name);
      if (legacyLandlordNameName && values[legacyLandlordNameName] !== name)
        setFieldValue(legacyLandlordNameName, name);
    } else {
      if (values[landlordIdName]) setFieldValue(landlordIdName, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExistingLandlord, addingNewLandlord, landlordIdName, landlordNameName, legacyLandlordNameName, setFieldValue]);

  /* backfill email when editing existing landlord by id */
  useEffect(() => {
    if (addingNewLandlord) return;
    if (!values[landlordEmailName] && landlords?.length && values[landlordIdName]) {
      const match = landlords.find((l) => partyId(l) === values[landlordIdName]);
      if (match?.email) setFieldValue(landlordEmailName, match.email);
    }
  }, [addingNewLandlord, landlords, values, landlordEmailName, landlordIdName, setFieldValue]);

  /* selected existing tenant by email */
  const selectedExistingTenant = useMemo(() => {
    const email = String(values?.[tenantEmailName] ?? "").trim().toLowerCase();
    if (!email) return undefined;
    return tenants.find((t) => (t.email ?? "").trim().toLowerCase() === email);
  }, [tenants, values, tenantEmailName]);

  /* sync tenant id/name when matched */
  useEffect(() => {
    if (addingNewTenant) return;
    if (selectedExistingTenant) {
      const id = partyId(selectedExistingTenant);
      const name = partyName(selectedExistingTenant);
      if (values[tenantIdName] !== id) setFieldValue(tenantIdName, id);
      if (values[tenantNameName] !== name) setFieldValue(tenantNameName, name);
      if (legacyTenantNameName && values[legacyTenantNameName] !== name)
        setFieldValue(legacyTenantNameName, name);
    } else {
      if (values[tenantIdName]) setFieldValue(tenantIdName, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExistingTenant, addingNewTenant, tenantIdName, tenantNameName, legacyTenantNameName, setFieldValue]);

  /* tenant prefill from logged-in user */
  useEffect(() => {
    const nameFromUser = (loggedInUser?.name ?? loggedInUser?.fullName ?? "").trim();
    const emailFromUser = (loggedInUser?.email ?? "").trim();
    const m = tenants.find(
      (t) =>
        (emailFromUser && (t.email ?? "").trim().toLowerCase() === emailFromUser.toLowerCase()) ||
        (nameFromUser && (t.name ?? t.fullName) === nameFromUser)
    ) || undefined;
    if (!values[tenantIdName] && m) setFieldValue(tenantIdName, partyId(m));
  }, [loggedInUser, tenants, tenantIdName, setFieldValue, values]);

  const onBlurTouch = (name: string) => () => setFieldTouched(name, true);

  return (
    <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6">
      <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs text-white">2</span>
        Party Information
      </h3>

      {/* ── Landlord ─────────────────────────────────────── */}
      <div className="space-y-4">
        <h4 className="text-base font-semibold">Landlord Information</h4>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Landlord Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name={landlordNameName}
            placeholder="Property Owner or Management Company"
            value={String(values[landlordNameName] ?? "")}
            onChange={(e) => setFieldValue(landlordNameName, e.target.value)}
            onBlur={onBlurTouch(landlordNameName)}
            className="w-full rounded-lg border border-gray-300 p-3 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          />
          <ErrorMessage name={landlordNameName} component="div" className="text-sm text-red-500" />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Landlord Email</label>
          {!addingNewLandlord ? (
            <EmailCombobox
              disabled={loadingLandlords}
              value={String(values[landlordEmailName] ?? "")}
              placeholder={loadingLandlords ? "Loading emails..." : "Type or search landlord email..."}
              loading={loadingLandlords}
              emails={landlordEmails}
              addNewLabel="Add new landlord..."
              onChange={(email) => {
                setFieldValue(landlordEmailName, email);
                setFieldTouched(landlordEmailName, true);
              }}
              onAddNew={() => {
                setFieldValue(landlordIdName, "");
                setFieldValue(landlordEmailName, "");
                setAddingNewLandlord(true);
              }}
              onClose={() => setFieldTouched(landlordEmailName, true)}
            />
          ) : (
            <NewPartyEmailInput
              label="Landlord"
              emailPlaceholder="landlord@domain.com"
              emailValue={String(values[landlordEmailName] ?? "")}
              onEmailChange={(v: string) => setFieldValue(landlordEmailName, v)}
              onCancel={() => {
                setAddingNewLandlord(false);
                setFieldValue(landlordEmailName, "");
              }}
            />
          )}
          <ErrorMessage name={landlordEmailName} component="div" className="text-sm text-red-500" />
        </div>

        {/* Landlord Address */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Landlord Address</label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            <div className="col-span-1 sm:col-span-2 md:col-span-3">
              <input
                name="landlord_address_S1"
                placeholder="Street Address Line 1"
                autoComplete="address-line1"
                value={String(values["landlord_address_S1"] ?? "")}
                onChange={(e) => setFieldValue("landlord_address_S1", e.target.value)}
                onBlur={onBlurTouch("landlord_address_S1")}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <ErrorMessage name="landlord_address_S1" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1 sm:col-span-2 md:col-span-3">
              <input
                name="landlord_address_S2"
                placeholder="Street Address Line 2 (optional)"
                autoComplete="address-line2"
                value={String(values["landlord_address_S2"] ?? "")}
                onChange={(e) => setFieldValue("landlord_address_S2", e.target.value)}
                onBlur={onBlurTouch("landlord_address_S2")}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <ErrorMessage name="landlord_address_S2" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="landlord_city"
                placeholder="City"
                autoComplete="address-level2"
                value={String(values["landlord_city"] ?? "")}
                onChange={(e) => setFieldValue("landlord_city", e.target.value)}
                onBlur={onBlurTouch("landlord_city")}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <ErrorMessage name="landlord_city" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="landlord_state"
                placeholder="State"
                autoComplete="address-level1"
                value={String(values["landlord_state"] ?? "")}
                onChange={(e) => setFieldValue("landlord_state", e.target.value)}
                onBlur={onBlurTouch("landlord_state")}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <ErrorMessage name="landlord_state" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="landlord_zip"
                placeholder="Zip / Postal Code"
                autoComplete="postal-code"
                value={String(values["landlord_zip"] ?? "")}
                onChange={(e) => setFieldValue("landlord_zip", e.target.value)}
                onBlur={onBlurTouch("landlord_zip")}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <ErrorMessage name="landlord_zip" component="div" className="text-sm text-red-500" />
            </div>
          </div>
        </div>
      </div>

      <hr className="my-2 border-gray-200" />

      {/* ── Tenant ───────────────────────────────────────── */}
      <div className="space-y-4">
        <h4 className="text-base font-semibold">Tenant Information</h4>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">
            Tenant Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name={tenantNameName}
            placeholder="Your Company Name"
            value={String(values[tenantNameName] ?? "")}
            onChange={(e) => setFieldValue(tenantNameName, e.target.value)}
            onBlur={onBlurTouch(tenantNameName)}
            className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
          />
          <ErrorMessage name={tenantNameName} component="div" className="text-sm text-red-500" />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tenant Email</label>
          {!addingNewTenant ? (
            <EmailCombobox
              disabled={loadingTenants}
              value={String(values[tenantEmailName] ?? "")}
              placeholder={loadingTenants ? "Loading emails..." : "Type or search tenant email..."}
              loading={loadingTenants}
              emails={tenantEmails}
              addNewLabel="Add new tenant..."
              onChange={(email) => {
                setFieldValue(tenantEmailName, email);
                setFieldTouched(tenantEmailName, true);
              }}
              onAddNew={() => {
                setFieldValue(tenantIdName, "");
                setFieldValue(tenantEmailName, "");
                setAddingNewTenant(true);
              }}
              onClose={() => setFieldTouched(tenantEmailName, true)}
            />
          ) : (
            <NewPartyEmailInput
              label="Tenant"
              emailPlaceholder="tenant@company.com"
              emailValue={String(values[tenantEmailName] ?? "")}
              onEmailChange={(v: string) => setFieldValue(tenantEmailName, v)}
              onCancel={() => {
                setAddingNewTenant(false);
                setFieldValue(tenantEmailName, "");
              }}
            />
          )}
          <ErrorMessage name={tenantEmailName} component="div" className="text-sm text-red-500" />
        </div>

        {/* Tenant Address */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tenant Address</label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            <div className="col-span-1 sm:col-span-2 md:col-span-3">
              <input
                name="tenant_address_S1"
                placeholder="Street Address Line 1"
                autoComplete="address-line1"
                value={String(values["tenant_address_S1"] ?? "")}
                onChange={(e) => setFieldValue("tenant_address_S1", e.target.value)}
                onBlur={onBlurTouch("tenant_address_S1")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
              />
              <ErrorMessage name="tenant_address_S1" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1 sm:col-span-2 md:col-span-3">
              <input
                name="tenant_address_S2"
                placeholder="Street Address Line 2 (optional)"
                autoComplete="address-line2"
                value={String(values["tenant_address_S2"] ?? "")}
                onChange={(e) => setFieldValue("tenant_address_S2", e.target.value)}
                onBlur={onBlurTouch("tenant_address_S2")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
              />
              <ErrorMessage name="tenant_address_S2" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="tenant_city"
                placeholder="City"
                autoComplete="address-level2"
                value={String(values["tenant_city"] ?? "")}
                onChange={(e) => setFieldValue("tenant_city", e.target.value)}
                onBlur={onBlurTouch("tenant_city")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
              />
              <ErrorMessage name="tenant_city" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="tenant_state"
                placeholder="State"
                autoComplete="address-level1"
                value={String(values["tenant_state"] ?? "")}
                onChange={(e) => setFieldValue("tenant_state", e.target.value)}
                onBlur={onBlurTouch("tenant_state")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
              />
              <ErrorMessage name="tenant_state" component="div" className="text-sm text-red-500" />
            </div>
            <div className="col-span-1">
              <input
                name="tenant_zip"
                placeholder="Zip Code"
                autoComplete="postal-code"
                value={String(values["tenant_zip"] ?? "")}
                onChange={(e) => setFieldValue("tenant_zip", e.target.value)}
                onBlur={onBlurTouch("tenant_zip")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-700"
              />
              <ErrorMessage name="tenant_zip" component="div" className="text-sm text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Hidden ids & legacy fields */}
      <input type="hidden" name={landlordIdName} value={String(values[landlordIdName] ?? "")} readOnly />
      <input type="hidden" name={tenantIdName} value={String(values[tenantIdName] ?? "")} readOnly />
      {legacyLandlordNameName && (
        <input type="hidden" name={legacyLandlordNameName} value={String(values[legacyLandlordNameName] ?? "")} readOnly />
      )}
      {legacyTenantNameName && (
        <input type="hidden" name={legacyTenantNameName} value={String(values[legacyTenantNameName] ?? "")} readOnly />
      )}
    </div>
  );
};
