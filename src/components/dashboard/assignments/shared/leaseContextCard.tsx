/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo } from "react";

type LeaseData = {
  Title?: string;
  property_address?: string;
  Term?: string;
  Rent?: number | string | null;
  Deposit?: number | string | null;
  Assignment_Clause?: string;
  size?: number;
};

type Props = {
  lease?: LeaseData | null;
  badgeText?: string; // e.g. "Consent Required"
  showBadge?: boolean;
  clampChars?: number; // default 420
  className?: string; // wrapper override
};

const asText = (v: any) => {
  const s = String(v ?? "").trim();
  return s && s !== "null" && s !== "undefined" ? s : "N/A";
};

const money = (v: any) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return "N/A";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
};

const clamp = (value: any, chars: number) => {
  const s = asText(value);
  if (s === "N/A") return s;
  return s.length > chars ? `${s.slice(0, chars)}…` : s;
};

export const LeaseContextCard: React.FC<Props> = ({
  lease,
  badgeText = "Consent Required",
  showBadge = true,
  clampChars = 420,
  className = "",
}) => {
  const clausePreview = useMemo(
    () => clamp(lease?.Assignment_Clause, clampChars),
    [lease?.Assignment_Clause, clampChars]
  );

  return (
    <div className={["rounded-lg border border-gray-200 bg-white p-4", className].join(" ")}>
      <div className="text-[13px] font-semibold text-[#09090B]">Lease Context</div>

      <div className="mt-3 space-y-2 text-[12px] text-gray-600">
        <div className="flex justify-between gap-3">
          <span className="text-[12px] leading-[14px] text-gray-600">Title</span>
          <span className="text-[#09090B] text-[12px] font-bold leading-[120%] text-right">
            {asText(lease?.Title)}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-[12px] leading-[14px] text-gray-600">Property</span>
          <span className="text-[#09090B] text-[12px] font-bold leading-[120%] text-right">
            {asText(lease?.property_address)}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-[12px] leading-[14px] text-gray-600">Term</span>
          <span className="text-[#09090B] text-[12px] font-bold leading-[120%] text-right">
            {asText(lease?.Term)}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-[12px] leading-[14px] text-gray-600">Rent</span>
          <span className="text-[#09090B] text-[12px] font-bold leading-[120%] text-right">
            {lease?.Rent == null ? "N/A" : money(lease?.Rent)}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-[12px] leading-[14px] text-gray-600">Deposit</span>
          <span className="text-[#09090B] text-[12px] font-bold leading-[120%] text-right">
            {lease?.Deposit == null ? "N/A" : money(lease?.Deposit)}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-200">
          <div className="text-[12px] font-semibold leading-[14px] text-[#09090B]">
            Assignment Clause
          </div>

          <div className="mt-2 flex flex-col gap-[6px] rounded-[6px] border border-[#D1D5DB] bg-[#F1F5F9] p-2">
            <p className="text-[12px] font-semibold leading-[14px] text-[#09090B] whitespace-pre-line">
              {clausePreview}
            </p>

            {showBadge && (
              <div className="inline-flex w-fit items-center rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700 border border-blue-200">
                {badgeText}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
