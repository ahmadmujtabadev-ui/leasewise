/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from "react";
import { useRouter } from "next/router";
import { FileText, Plus } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppSelector } from "@/hooks/hooks";
import { RootState } from "@/redux/store";
import type { LoggedInUser } from "@/types/user";
import {
    FEATURE_REGISTRY,
    useDocStorageDashboard,
} from "@/hooks/useDashboard";
import EvictionIcon from "@/icons/law-icon.svg";
import LegalIcon from "@/icons/legal.svg";
import AmmendmentIcon from "@/icons/ammendment-icon.svg";
import { getStatusPill } from "@/utils/globallstatus";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { FeatureConfig, RecentDoc, StatCard, UserRole } from "@/types/dashboardstat";

// ─── Feature Icons ────────────────────────────────────────────────────────────
const FICONS: Record<string, React.ElementType> = {
    evictions: EvictionIcon,
    legal_notices: LegalIcon,
    amendment: AmmendmentIcon,
};

const FIcon = ({ k, size = 15, color }: { k: string; size?: number; color?: string }) => {
    const I = FICONS[k] ?? FileText;
    return (
        <I
            width={size}
            height={size}
            size={size}
            color={color}
            style={{ color, fill: "none", stroke: color, width: size, height: size, flexShrink: 0 }}
        />
    );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (iso?: string) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
};
const ago = (iso?: string) => {
    if (!iso) return "";
    const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m}m ago`;
    if (m < 1440) return `${Math.floor(m / 60)}h ago`;
    return `${Math.floor(m / 1440)}d ago`;
};
const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

// ─────────────────────────────────────────────────────────────────────────────
//  ACTIVITY CHART
// ─────────────────────────────────────────────────────────────────────────────
const ActivityChart = ({ statCards }: { statCards: StatCard[] }) => {
    const months = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
    const data = months.map((month, i) => ({
        month,
        docs: Math.max(1, Math.round((statCards.reduce((s, c) => s + c.count, 0) / 6) * (0.5 + i * 0.12))),
    }));

    return (
        <div className="bg-white overflow-hidden">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-[#EAECF0]">
                <p className="m-0 text-[14px] sm:text-[15px] font-bold text-[#0D1B2A] tracking-[-0.2px]">Activity</p>
                <p className="mt-0.5 mb-0 text-[11px] sm:text-xs text-[#9AA5B4]">Documents over 6 months</p>
            </div>
            <div className="px-3 sm:px-4 pt-4 pb-3">
                <ResponsiveContainer width="100%" height={110}>
                    <BarChart data={data} barSize={16} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
                        <XAxis
                            dataKey="month"
                            tick={{ fontSize: 11, fill: "#081930", fontWeight: 600 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: "#F2F8FF", radius: 4 }}
                            contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #EAECF0", padding: "4px 10px", color: "#0D1B2A" }}
                            formatter={(v: any) => [`${v} docs`, ""]}
                            labelStyle={{ display: "none" }}
                        />
                        <Bar dataKey="docs" radius={[4, 4, 0, 0]}>
                            {data.map((_, i) => (
                                <Cell key={i} fill={i === data.length - 1 ? "#2D8EEF" : "#767a83"} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
                <div className="flex justify-between items-center mt-2 pt-3 border-t border-[#EAECF0]">
                    <div className="text-center">
                        <div className="text-[16px] sm:text-[18px] font-bold text-[#0D1B2A] leading-none">
                            {statCards.reduce((s, c) => s + c.count, 0)}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-[#9AA5B4] mt-0.5 font-medium uppercase tracking-wide">Total</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[16px] sm:text-[18px] font-bold text-[#2D8EEF] leading-none">
                            {data[data.length - 1].docs}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-[#9AA5B4] mt-0.5 font-medium uppercase tracking-wide">This Month</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[16px] sm:text-[18px] font-bold text-emerald-600 leading-none">
                            +{Math.round(((data[5].docs - data[4].docs) / Math.max(data[4].docs, 1)) * 100)}%
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-[#9AA5B4] mt-0.5 font-medium uppercase tracking-wide">vs Last</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  PAGE HEADER
// ─────────────────────────────────────────────────────────────────────────────
const PageHeader = ({
    user, isLoading,
}: { user: any | null; totalDocs: number; enabledTotal: number; isLoading: boolean }) => {
    const name = (user?.fullName ?? "there").split(" ")[0];

    return (
        <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
                <p className="m-0 text-[10px] sm:text-[11px] text-[#9AA5B4] font-medium tracking-[0.03em] uppercase">
                    {greeting()}
                </p>
                <h1 className="mt-0.5 mb-0 text-[18px] sm:text-[22px] font-bold text-[#0D1B2A] tracking-[-0.4px] leading-tight">
                    {name}
                </h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
                {isLoading && (
                    <div className="w-4 h-4 border-2 border-[#2D8EEF] border-t-transparent rounded-full animate-spin" />
                )}
           
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  STAT CARD
// ─────────────────────────────────────────────────────────────────────────────
const StatCardItem = ({ card, onClick }: { card: StatCard; onClick: () => void }) => (
    <button
        onClick={onClick}
        className="w-full text-left rounded-lg px-3 sm:px-5 py-3 sm:py-5 bg-white border border-[#EAECF0] cursor-pointer transition-colors duration-150"
    >
        <div className="text-[20px] sm:text-[28px] font-extrabold text-[#555555] leading-none tracking-[-1.5px]">
            {card.count}
        </div>
        <div className="text-[11px] sm:text-sm font-semibold text-black mt-1 leading-tight">{card.label}</div>
        <div className="text-[10px] sm:text-xs text-[#9AA5B4] mt-0.5 leading-tight hidden sm:block">Total filed documents</div>
        <div className="text-[9px] text-[#9AA5B4] mt-0.5 leading-tight sm:hidden">Total filed</div>
    </button>
);

// ─────────────────────────────────────────────────────────────────────────────
//  RECENT DOCS TABLE
// ─────────────────────────────────────────────────────────────────────────────
const DocsTable = ({
    docs, isLoading, activeFilter, onFilterChange, roleFeatures, statCards,
}: {
    docs: RecentDoc[];
    isLoading: boolean;
    activeFilter: string;
    onFilterChange: (f: string) => void;
    roleFeatures: FeatureConfig[];
    statCards: StatCard[];
}) => {
    const tabs = [{ key: "all", label: "All" }, ...roleFeatures.map(f => ({ key: f.key, label: f.label }))];
    const rows = activeFilter === "all" ? docs : docs.filter(d => d.doc_type === activeFilter);

    return (
        <div className="rounded-lg overflow-hidden bg-white border border-[#EAECF0] flex flex-col">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 sm:px-6 py-3 sm:py-4 border-b border-[#EAECF0]">
                <span className="text-[13px] sm:text-[15px] font-bold text-[#555555] tracking-[-0.2px]">
                    Recent Documents
                </span>
                <div className="flex items-center gap-1 rounded-full p-1 bg-[#F8F9FB] border border-[#EAECF0] overflow-x-auto max-w-full">
                    {tabs.map(t => (
                        <button
                            key={t.key}
                            onClick={() => onFilterChange(t.key)}
                            className={[
                                "px-2.5 sm:px-4 py-1 sm:py-[5px] rounded-full text-[10px] sm:text-xs font-semibold border-none cursor-pointer transition-all duration-[140ms] whitespace-nowrap shrink-0",
                                activeFilter === t.key
                                    ? "bg-[#2D8EEF] text-white shadow-[0_1px_4px_rgba(45,142,239,0.25)]"
                                    : "bg-transparent text-[#4A5568]",
                            ].join(" ")}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Desktop column headers */}
            <div className="hidden sm:grid sm:grid-cols-[1fr_110px_130px_110px] px-6 py-[10px] border-b border-[#EAECF0]">
                {["Document", "Type", "Status", "Updated"].map(h => (
                    <span key={h} className="text-[10px] font-bold tracking-[0.08em] uppercase text-[#9AA5B4]">{h}</span>
                ))}
            </div>

            {/* Mobile column headers */}
            <div className="sm:hidden grid grid-cols-[1fr_auto] px-3 py-2 border-b border-[#EAECF0]">
                {["Document", "Updated"].map(h => (
                    <span key={h} className="text-[9px] font-bold tracking-[0.08em] uppercase text-[#9AA5B4]">{h}</span>
                ))}
            </div>

            {/* Rows — flex-1 grows to fill available space, pushing chart to bottom */}
            <div className="flex-1">
                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="px-3 sm:px-6 py-3 border-b border-[#F8F9FB] animate-pulse">
                            {/* Mobile skeleton */}
                            <div className="sm:hidden flex justify-between items-center gap-2">
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <div className="h-[10px] rounded w-3/4 bg-[#F0F4F8]" />
                                    <div className="flex gap-1.5">
                                        <div className="h-4 rounded-full w-12 bg-[#F0F4F8]" />
                                        <div className="h-4 rounded-full w-12 bg-[#F0F4F8]" />
                                    </div>
                                </div>
                                <div className="h-[10px] rounded w-10 bg-[#F0F4F8]" />
                            </div>
                            {/* Desktop skeleton */}
                            <div className="hidden sm:grid sm:grid-cols-[1fr_110px_130px_110px] items-center gap-2">
                                <div className="h-[11px] rounded w-[130px] bg-[#F0F4F8]" />
                                <div className="h-5 rounded-full w-[70px] bg-[#F0F4F8]" />
                                <div className="h-5 rounded-full w-20 bg-[#F0F4F8]" />
                                <div className="h-[11px] rounded w-[55px] bg-[#F0F4F8]" />
                            </div>
                        </div>
                    ))
                ) : rows.length === 0 ? (
                    <div className="py-12 text-center text-[13px] text-[#9AA5B4]">
                        No documents found
                    </div>
                ) : (
                    rows.map((doc, i) => {
                        const pill = getStatusPill(doc.status);
                        return (
                            <div
                                key={doc.id}
                                className={[
                                    "cursor-pointer transition-colors duration-100 hover:bg-[#F2F8FF]",
                                    i < rows.length - 1 ? "border-b border-[#EAECF0]" : "",
                                ].join(" ")}
                            >
                                {/* Mobile row */}
                                <div className="sm:hidden px-3 py-2.5 grid grid-cols-[1fr_auto] gap-2 items-start">
                                    <div className="flex flex-col gap-1 min-w-0">
                                        <span className="text-[12px] font-medium text-[#0D1B2A] truncate">{doc.title}</span>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-[10px] font-semibold px-2 py-[2px] rounded-full bg-[#EBF5FF] text-[#2D8EEF]">
                                                {doc.featureLabel}
                                            </span>
                                            <span
                                                className={`${pill.className} whitespace-nowrap`}
                                                style={{ fontSize: 10, padding: "2px 7px" }}
                                            >
                                                {pill.label}
                                            </span>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-[#9AA5B4] shrink-0 pt-0.5">{ago(doc.updated_at)}</span>
                                </div>

                                {/* Desktop row */}
                                <div className="hidden sm:grid sm:grid-cols-[1fr_110px_130px_110px] px-6 py-3 items-center">
                                    <span className="text-[13px] font-medium text-[#0D1B2A] truncate pr-3">{doc.title}</span>
                                    <span className="inline-flex text-[11px] font-semibold px-[10px] py-[3px] rounded-full bg-[#EBF5FF] text-[#2D8EEF] w-fit">
                                        {doc.featureLabel}
                                    </span>
                                    <div className="flex items-center">
                                        <span className={`${pill.className} whitespace-nowrap w-fit`}>{pill.label}</span>
                                    </div>
                                    <div>
                                        <div className="text-xs text-[#4A5568]">{fmt(doc.updated_at)}</div>
                                        <div className="text-[11px] text-[#9AA5B4] mt-px">{ago(doc.updated_at)}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Activity Chart — pinned to bottom via flex-col + flex-1 above */}
            {!isLoading && (
                <div className="border-t border-[#EAECF0] mt-auto">
                    <ActivityChart statCards={statCards} />
                </div>
            )}
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  SIDEBAR — stacks below table on mobile, beside on lg+
// ─────────────────────────────────────────────────────────────────────────────
const Sidebar = ({
    statCards, roleFeatures, onAction,
}: {
    statCards: StatCard[];
    roleFeatures: FeatureConfig[];
    onAction: (createRoute: string) => void;
}) => {
    const upcoming = FEATURE_REGISTRY.filter(f => f.roles.length === 0);
    const total = statCards.reduce((s, c) => s + c.count, 0);

    return (
        <div className="flex flex-col gap-3 sm:gap-3.5">

            {/* Quick Actions */}
            <div className="rounded-lg overflow-hidden bg-white border border-[#EAECF0]">
                <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-[#EAECF0]">
                    <p className="m-0 text-[13px] sm:text-[15px] font-bold text-[#555555] tracking-[-0.2px]">Quick Actions</p>
                    <p className="mt-0.5 mb-0 text-[11px] sm:text-xs text-[#9AA5B4]">Start a new document</p>
                </div>
                {/* Mobile: horizontal scroll chips */}
                <div className="sm:hidden flex gap-2 px-3 py-3 overflow-x-auto">
                    {roleFeatures.map(f => (
                        <button
                            key={f.key}
                            onClick={() => onAction(f.createRoute)}
                            className="flex flex-col items-center gap-1.5 shrink-0 px-3 py-2.5 rounded-xl border border-[#EAECF0] bg-[#F8F9FB] cursor-pointer hover:bg-[#EBF5FF] transition-colors min-w-[68px]"
                        >
                            <div className="w-7 h-7 rounded-[8px] bg-[#2D8EEF] flex items-center justify-center">
                                <FIcon k={f.key} size={32} color="#fff" />
                            </div>
                            <span className="text-[9px] font-medium text-[#0D1B2A] text-center leading-tight">{f.label}</span>
                        </button>
                    ))}
                </div>
                {/* Desktop: vertical list */}
                <div className="hidden sm:block p-3">
                    {roleFeatures.map(f => (
                        <button
                            key={f.key}
                            onClick={() => onAction(f.createRoute)}
                            className="flex items-center gap-3 w-full rounded-xl px-3 py-[10px] border-none bg-transparent cursor-pointer transition-colors duration-[130ms] mb-0.5 hover:bg-[#F2F8FF]"
                        >
                            <div className="w-8 h-8 rounded-[9px] bg-[#2D8EEF] flex items-center justify-center shrink-0">
                                <FIcon k={f.key} size={42} color="#fff" />
                            </div>
                            <span className="flex-1 text-[13px] font-medium text-[#0D1B2A] text-left">New {f.label}</span>
                            <Plus size={13} className="text-[#9AA5B4]" />
                        </button>
                    ))}
                </div>
            </div>

            {/* Workflows */}
            <div className="rounded-lg overflow-hidden bg-white border border-[#EAECF0]">
                <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-[#EAECF0]">
                    <p className="m-0 text-[13px] sm:text-[15px] font-bold text-[#555555] tracking-[-0.2px]">Workflows</p>
                </div>
                {/* Mobile: 2-col compact grid */}
                <div className="sm:hidden grid grid-cols-2 gap-2 p-3">
                    {statCards.map(card => (
                        <div key={card.key} className="flex items-center justify-between bg-[#F8F9FB] rounded-lg px-2.5 py-2 border border-[#EAECF0]">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <FIcon k={card.key} size={24} color="#9AA5B4" />
                                <span className="text-[10px] font-semibold text-[#4A5568] truncate">{card.label}</span>
                            </div>
                            <span className="text-[12px] font-bold text-[#0D1B2A] ml-1 shrink-0">{card.count}</span>
                        </div>
                    ))}
                </div>
                {/* Desktop: progress bars */}
                <div className="hidden sm:block px-5 py-4">
                    {statCards.map(card => {
                        const pct = total > 0 ? Math.round((card.count / total) * 100) : 0;
                        return (
                            <div key={card.key} className="mb-[18px]">
                                <div className="flex justify-between items-center mb-1.5">
                                    <div className="flex items-center gap-2">
                                        <FIcon k={card.key} size={36} color="#9AA5B4" />
                                        <span className="text-sm font-semibold text-[#4A5568] mt-0.5">{card.label}</span>
                                    </div>
                                    <span className="text-[13px] font-bold text-[#0D1B2A]">{card.count}</span>
                                </div>
                                <div className="h-[3px] rounded-full bg-[#EAECF0]">
                                    <div
                                        className="h-full bg-[#2D8EEF] rounded-full transition-[width] duration-300 ease-in-out"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                    {upcoming.length > 0 && (
                        <div className="pt-3.5 border-t border-[#EAECF0] mt-0.5">
                            <p className="text-[10px] font-bold text-[#9AA5B4] uppercase tracking-[0.08em] m-0 mb-2">Coming Soon</p>
                            <div className="flex flex-wrap gap-1.5">
                                {upcoming.map(f => (
                                    <span key={f.key} className="text-[11px] px-[10px] py-[3px] rounded-[6px] bg-[#F8F9FB] text-[#9AA5B4] border border-[#EAECF0]">
                                        {f.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                {/* Mobile coming soon */}
                {upcoming.length > 0 && (
                    <div className="sm:hidden px-3 pb-3">
                        <p className="text-[9px] font-bold text-[#9AA5B4] uppercase tracking-[0.08em] m-0 mb-1.5">Coming Soon</p>
                        <div className="flex flex-wrap gap-1">
                            {upcoming.map(f => (
                                <span key={f.key} className="text-[9px] px-2 py-[2px] rounded-[5px] bg-[#F8F9FB] text-[#9AA5B4] border border-[#EAECF0]">
                                    {f.label}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function MainPage() {
    const router = useRouter();
    const [filter, setFilter] = useState("all");

    const loggedInUser = useAppSelector(
        (s: RootState) => s.dashboard.loggedInUser
    ) as LoggedInUser | null;

    const role: UserRole = loggedInUser?.role === "tenant" ? "tenant" : "landlord";

    const { statCards, recentDocs, enabledTotal, totalDocuments, isLoading, roleFeatures } =
        useDocStorageDashboard({ role });

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-[#F8F9FB]">
                <div className="w-full px-3 sm:px-5 lg:px-8 pt-4 sm:pt-6 lg:pt-8 pb-12">

                    <PageHeader
                        user={loggedInUser}
                        totalDocs={totalDocuments}
                        enabledTotal={enabledTotal}
                        isLoading={isLoading}
                    />

                    {/* Stat Cards: 2 cols mobile → 3 cols tablet → auto on desktop */}
                    {(isLoading || statCards.length > 0) && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2 sm:gap-3 lg:gap-4 mb-3 sm:mb-4 lg:mb-5">
                            {isLoading
                                ? Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="animate-pulse h-[80px] sm:h-[100px] bg-white border border-[#EAECF0] rounded-lg" />
                                ))
                                : statCards.map(card => (
                                    <StatCardItem key={card.key} card={card} onClick={() => router.push(card.viewAllRoute)} />
                                ))
                            }
                        </div>
                    )}

                    {/* Table + Sidebar: stacked on mobile, side-by-side on lg+ */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] xl:grid-cols-[1fr_280px] gap-3 sm:gap-4">
                        <DocsTable
                            docs={recentDocs}
                            isLoading={isLoading}
                            activeFilter={filter}
                            onFilterChange={setFilter}
                            roleFeatures={roleFeatures}
                            statCards={statCards}
                        />
                        <Sidebar
                            statCards={statCards}
                            roleFeatures={roleFeatures}
                            onAction={(route) => router.push(route)}
                        />
                    </div>

                </div>
            </div>
        </DashboardLayout>
    );
}