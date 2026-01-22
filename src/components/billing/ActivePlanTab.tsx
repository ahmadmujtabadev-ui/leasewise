"use client";

import React, { useMemo } from "react";
import {
  BadgeCheck,
  Boxes,
  CalendarDays,
  DollarSign,
  Layers,
  TrendingUp,
} from "lucide-react";
import { useAppSelector } from "@/hooks/hooks";
import type { PurchasedPlanSummaryItem, ProductKind } from "@/types/billing";

const PRIMARY = "#2D8EEF";

function fmtMoney(n: number) {
  return `$${Number(n || 0).toFixed(2)}`;
}

function fmtDate(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function KindPill({ kind }: { kind: ProductKind }) {
  const map: Record<ProductKind, { label: string; cls: string }> = {
    plan: { label: "Plan", cls: "bg-blue-50 text-blue-700 border-blue-200" },
    service: { label: "Service", cls: "bg-violet-50 text-violet-700 border-violet-200" },
    addon: { label: "Add-on", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  };
  const it = map[kind];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${it.cls}`}
    >
      {it.label}
    </span>
  );
}

function StatusPill({ status }: { status: "active" | "inactive" }) {
  const cls =
    status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-gray-50 text-gray-700 border-gray-200";

  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* subtle primary glow */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full opacity-15"
        style={{ background: PRIMARY }}
      />
      <div className="flex items-center gap-3">
        <div
          className="rounded-xl p-2"
          style={{ background: "rgba(45,142,239,0.12)" }}
        >
          <div className="text-slate-900">{icon}</div>
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-gray-500">{label}</div>
          <div className="truncate text-sm font-bold text-slate-900">{value}</div>
        </div>
      </div>
    </div>
  );
}

function EntitlementCard({ item }: { item: PurchasedPlanSummaryItem }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* left primary accent */}
      <div className="absolute left-0 top-0 h-full w-1.5" style={{ background: PRIMARY }} />

      {/* subtle corner tint */}
      <div
        className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full opacity-10"
        style={{ background: PRIMARY }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="truncate text-sm font-semibold text-slate-900">
              {item.name}
            </div>

            {/* stronger “primary-ish” outline on pills */}
            <KindPill kind={item.kind} />
            <StatusPill status={item.status} />
          </div>

          <div className="mt-1 text-xs text-gray-500">
            Item ID:{" "}
            <span className="font-medium text-gray-700">{item.item_id}</span>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="text-sm font-bold text-slate-900">
            {fmtMoney(item.total_spent)}
          </div>
          <div className="text-xs text-gray-500">Total spent</div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div
          className="rounded-xl border border-gray-200 p-3"
          style={{ background: "rgba(45,142,239,0.06)" }}
        >
          <div className="text-[11px] font-semibold text-gray-600">Quantity</div>
          <div className="mt-1 text-sm font-bold text-slate-900">{item.quantity}</div>
        </div>

        <div
          className="rounded-xl border border-gray-200 p-3"
          style={{ background: "rgba(45,142,239,0.06)" }}
        >
          <div className="text-[11px] font-semibold text-gray-600">Unit price</div>
          <div className="mt-1 text-sm font-bold text-slate-900">{fmtMoney(item.unit_price)}</div>
        </div>

        <div
          className="rounded-xl border border-gray-200 p-3"
          style={{ background: "rgba(45,142,239,0.06)" }}
        >
          <div className="text-[11px] font-semibold text-gray-600">Purchases</div>
          <div className="mt-1 text-sm font-bold text-slate-900">{item.purchase_count}</div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2 rounded-xl border border-gray-200 bg-white p-3">
          <CalendarDays className="mt-0.5 h-4 w-4" style={{ color: PRIMARY }} />
          <div>
            <div className="text-[11px] font-semibold text-gray-500">First purchased</div>
            <div className="text-xs font-semibold text-slate-900">
              {fmtDate(item.first_purchased_at)}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-gray-200 bg-white p-3">
          <TrendingUp className="mt-0.5 h-4 w-4" style={{ color: PRIMARY }} />
          <div>
            <div className="text-[11px] font-semibold text-gray-500">Last purchased</div>
            <div className="text-xs font-semibold text-slate-900">
              {fmtDate(item.last_purchased_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: PurchasedPlanSummaryItem[];
}) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-base font-semibold text-slate-900">{title}</div>
          <div className="mt-1 text-sm text-gray-500">{subtitle}</div>
        </div>

        {/* small primary divider badge */}
        <div
          className="rounded-full px-3 py-1 text-xs font-semibold"
          style={{ background: "rgba(45,142,239,0.12)", color: PRIMARY }}
        >
          {items.length} active
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((it) => (
          <EntitlementCard key={it.item_id} item={it} />
        ))}
      </div>
    </div>
  );
}

export const ActivePlanTab: React.FC = () => {
  const plans = useAppSelector((s) => s.billingSubscription.purchasedPlans);
  const summary = useAppSelector((s) => s.billingSubscription.summary);

  const activeOnly = useMemo(() => plans.filter((p) => p.status === "active"), [plans]);

  const grouped = useMemo(() => {
    const corePlans = activeOnly.filter((p) => p.kind === "plan");
    const services = activeOnly.filter((p) => p.kind === "service");
    const addons = activeOnly.filter((p) => p.kind === "addon");
    return { corePlans, services, addons };
  }, [activeOnly]);

  if (activeOnly.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="text-lg font-semibold text-slate-900">No active purchases</div>
        <div className="mt-1 text-sm text-gray-500">
          Purchase a plan from the Plans tab to activate it.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary header */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {/* header gradient tint */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background: `linear-gradient(90deg, rgba(45,142,239,0.18), rgba(45,142,239,0.04), rgba(255,255,255,0))`,
          }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-semibold text-slate-900">Current Plan & Entitlements</div>
            <div className="mt-1 text-sm text-gray-500">
              All your active plans, services, and add-ons in one place.
            </div>
          </div>

          <div
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold"
            style={{ background: "rgba(45,142,239,0.08)", borderColor: "rgba(45,142,239,0.25)", color: "#0f172a" }}
          >
            <BadgeCheck className="h-4 w-4" style={{ color: PRIMARY }} />
            Active: {activeOnly.length}
          </div>
        </div>

        {/* summary cards */}
        {summary ? (
          <div className="relative mt-5 grid gap-3 md:grid-cols-4">
            <Stat icon={<Layers className="h-5 w-5" style={{ color: PRIMARY }} />} label="Unique products" value={`${summary.total_unique_plans}`} />
            <Stat icon={<Boxes className="h-5 w-5" style={{ color: PRIMARY }} />} label="Total quantity" value={`${summary.total_quantity}`} />
            <Stat icon={<DollarSign className="h-5 w-5" style={{ color: PRIMARY }} />} label="Total spent" value={fmtMoney(summary.total_spent)} />
            <Stat
              icon={<BadgeCheck className="h-5 w-5" style={{ color: PRIMARY }} />}
              label="Breakdown"
              value={`Plans ${summary.plans_breakdown.plans} • Services ${summary.plans_breakdown.services} • Add-ons ${summary.plans_breakdown.addons}`}
            />
          </div>
        ) : null}
      </div>

      <Section title="Core Plans" subtitle="These unlock the main product experiences." items={grouped.corePlans} />
      <Section title="Services" subtitle="One-time services you have purchased." items={grouped.services} />
      <Section title="Add-ons" subtitle="Extras and premium capabilities." items={grouped.addons} />
    </div>
  );
};
