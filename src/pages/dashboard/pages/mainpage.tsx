/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useRouter } from "next/router";
import {
    FileText, Plus, Loader2, LayoutGrid,
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppSelector } from "@/hooks/hooks";
import { RootState } from "@/redux/store";
import type { LoggedInUser } from "@/types/user";
import {
    FEATURE_REGISTRY,
    type FeatureConfig,
    type UserRole,
    type RecentDoc,
    type StatCard,
    useDocStorageDashboard,
} from "@/hooks/useDashboard";
import EvictionIcon from "@/icons/law-icon.svg";
import LegalIcon from "@/icons/legal.svg";
import { getStatusPill } from "@/utils/globallstatus";

// ─── Tokens ───────────────────────────────────────────────────────────────────
const C = {
    blue: "#2D8EEF",
    blueDark: "#1B72D0",
    blueHover: "#F2F8FF",
    text: "#0D1B2A",
    textSub: "#4A5568",
    textMute: "#9AA5B4",
    line: "#EAECF0",
    surface: "#FFFFFF",
    bg: "#F8F9FB",
};

// ─── Feature Icons (SVG-based) ────────────────────────────────────────────────
const FICONS: Record<string, React.ElementType> = {
    evictions: EvictionIcon,
    legal_notices: LegalIcon,
};

const FIcon = ({ k, size = 15, color }: { k: string; size?: number; color?: string }) => {
    const I = FICONS[k] ?? FileText;
    return (
        <I
            width={size}
            height={size}
            // for lucide fallback
            size={size}
            color={color}
            // for SVG files — most Next.js SVG setups respect these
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
const initials = (s: string) => s.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

// ─────────────────────────────────────────────────────────────────────────────
//  PAGE HEADER
// ─────────────────────────────────────────────────────────────────────────────
const PageHeader = ({
    user, isLoading,
}: { user: any | null; totalDocs: number; enabledTotal: number; isLoading: boolean }) => {
    const name = (user?.name ?? user?.email ?? "there").split(" ")[0];
    const av = initials(user?.name ?? user?.email ?? "U");

    return (
        <div className="flex items-center justify-between" style={{ marginBottom: 28 }}>
            <div>
                <p style={{ margin: 0, fontSize: 12, color: C.textMute, fontWeight: 500, letterSpacing: "0.03em", textTransform: "uppercase" }}>
                    {greeting()}
                </p>
                <h1 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: "-0.4px", lineHeight: 1.2 }}>
                    {name}&rsquo;s Dashboard
                </h1>
            </div>

            <div className="flex items-center gap-4">

                {isLoading && <Loader2 size={16} color={C.blue} className="animate-spin" />}

                <div
                    className="flex items-center justify-center rounded-full font-bold text-white"
                    style={{ width: 36, height: 36, fontSize: 13, background: C.blue, flexShrink: 0 }}
                >
                    {av}
                </div>
            </div>
        </div>

    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  STAT CARD — no hover, gray-200 icon bg, SVG icon, no ArrowUpRight
// ─────────────────────────────────────────────────────────────────────────────
const StatCardItem = ({ card, onClick }: { card: StatCard; onClick: () => void }) => (
    <button
        onClick={onClick}
        className="w-full text-left rounded-2xl"
        style={{
            padding: "22px 24px",
            background: C.surface,
            border: `1px solid ${C.line}`,
            boxShadow: "none",
            cursor: "pointer",
        }}
    >
        {/* Icon — gray-200 background, no border, no hover color change */}
        <div
            className="flex items-center justify-center rounded-xl mb-5"
            style={{ width: 36, height: 36, background: "#E5E7EB" /* gray-200 */ }}
        >
            <FIcon k={card.key} size={44} color={C.textSub} />
        </div>

        <div style={{ fontSize: 38, fontWeight: 800, color: C.text, lineHeight: 1, letterSpacing: "-2px" }}>
            {card.count}
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.textSub, marginTop: 4 }}>{card.label}</div>
        <div style={{ fontSize: 12, color: C.textMute, marginTop: 2 }}>Total filed documents</div>
    </button>
);

// ─────────────────────────────────────────────────────────────────────────────
//  RECENT DOCS TABLE
// ─────────────────────────────────────────────────────────────────────────────
const DocsTable = ({
    docs, isLoading, activeFilter, onFilterChange, roleFeatures,
}: {
    docs: RecentDoc[];
    isLoading: boolean;
    activeFilter: string;
    onFilterChange: (f: string) => void;
    roleFeatures: FeatureConfig[];
}) => {
    const tabs = [{ key: "all", label: "All" }, ...roleFeatures.map(f => ({ key: f.key, label: f.label }))];
    const rows = activeFilter === "all" ? docs : docs.filter(d => d.doc_type === activeFilter);

    return (
        <div className="rounded-2xl overflow-hidden" style={{ background: C.surface, border: `1px solid ${C.line}` }}>

            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${C.line}` }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: "-0.2px" }}>
                    Recent Documents
                </span>

                <div className="flex items-center gap-1 rounded-full p-1" style={{ background: C.bg, border: `1px solid ${C.line}` }}>
                    {tabs.map(t => (
                        <button
                            key={t.key}
                            onClick={() => onFilterChange(t.key)}
                            style={{
                                padding: "5px 16px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                                border: "none", cursor: "pointer", transition: "all 0.14s",
                                background: activeFilter === t.key ? C.blue : "transparent",
                                color: activeFilter === t.key ? "#fff" : C.textSub,
                                boxShadow: activeFilter === t.key ? "0 1px 4px rgba(45,142,239,0.25)" : "none",
                            }}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            <div
                style={{ display: "grid", gridTemplateColumns: "1fr 120px 140px 120px", padding: "10px 24px", borderBottom: `1px solid ${C.line}` }}
            >
                {["Document", "Type", "Status", "Updated"].map(h => (
                    <span key={h} style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.textMute }}>
                        {h}
                    </span>
                ))}
            </div>

            {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                    <div
                        key={i}
                        style={{ display: "grid", gridTemplateColumns: "1fr 120px 140px 120px", padding: "14px 24px", borderBottom: `1px solid ${C.bg}` }}
                        className="items-center animate-pulse"
                    >
                        <div className="flex items-center gap-3">
                            <div style={{ width: 28, height: 28, borderRadius: 7, background: "#F0F4F8", flexShrink: 0 }} />
                            <div style={{ height: 11, borderRadius: 4, width: 130, background: "#F0F4F8" }} />
                        </div>
                        <div style={{ height: 20, borderRadius: 20, width: 70, background: "#F0F4F8" }} />
                        <div style={{ height: 20, borderRadius: 20, width: 80, background: "#F0F4F8" }} />
                        <div style={{ height: 11, borderRadius: 4, width: 55, background: "#F0F4F8" }} />
                    </div>
                ))
            ) : rows.length === 0 ? (
                <div style={{ padding: "56px 0", textAlign: "center", fontSize: 13, color: C.textMute }}>
                    No documents found
                </div>
            ) : (
                rows.map((doc, i) => {
                    const pill = getStatusPill(doc.status); // ← your util
                    return (
                        <div
                            key={doc.id}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 120px 140px 120px",
                                padding: "12px 24px",
                                borderBottom: i < rows.length - 1 ? `1px solid ${C.line}` : "none",
                                cursor: "pointer",
                                transition: "background 0.1s",
                            }}
                            className="items-center"
                            onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = C.blueHover}
                            onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = "transparent"}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div style={{
                                    width: 28, height: 28, borderRadius: 7,
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                                }}>
                                    <FIcon k={doc.doc_type} size={44} color={C.textSub} />
                                </div>
                                <span style={{ fontSize: 13, fontWeight: 500, color: C.text }} className="truncate">{doc.title}</span>
                            </div>

                            {/* Type pill — blue */}
                            <span style={{ display: "inline-flex", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: "#EBF5FF", color: C.blue, width: "fit-content" }}>
                                {doc.featureLabel}
                            </span>

                            {/* Status pill — from your getStatusPill util */}
                            <span className={`${pill.className} whitespace-nowrap`}>
                                {pill.label}
                            </span>

                            <div>
                                <div style={{ fontSize: 12, color: C.textSub }}>{fmt(doc.updated_at)}</div>
                                <div style={{ fontSize: 11, color: C.textMute, marginTop: 1 }}>{ago(doc.updated_at)}</div>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
//  SIDEBAR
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
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Quick Actions */}
            <div className="rounded-2xl overflow-hidden" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
                <div className="px-5 py-4" style={{ borderBottom: `1px solid ${C.line}` }}>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: "-0.2px" }}>Quick Actions</p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textMute }}>Start a new document</p>
                </div>
                <div style={{ padding: "10px 12px" }}>
                    {roleFeatures.map(f => (
                        <button
                            key={f.key}
                            onClick={() => onAction(f.createRoute)}
                            className="flex items-center gap-3 w-full rounded-xl"
                            style={{ padding: "10px 12px", border: "none", background: "transparent", cursor: "pointer", transition: "background 0.13s", marginBottom: 2 }}
                            onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = C.blueHover}
                            onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = "transparent"}
                        >
                            <div style={{ width: 32, height: 32, borderRadius: 9, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <FIcon k={f.key} size={42} color="#fff" />
                            </div>
                            <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: C.text, textAlign: "left" }}>New {f.label}</span>
                            <Plus size={13} color={C.textMute} />
                        </button>
                    ))}
                </div>
            </div>

            {/* Modules */}
            <div className="rounded-2xl overflow-hidden" style={{ background: C.surface, border: `1px solid ${C.line}` }}>
                <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: `1px solid ${C.line}` }}>
                    <LayoutGrid size={13} color={C.blue} />
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: "-0.2px" }}>Modules</p>
                </div>
                <div style={{ padding: "16px 20px" }}>
                    {statCards.map(card => {
                        const pct = total > 0 ? Math.round((card.count / total) * 100) : 0;
                        return (
                            <div key={card.key} style={{ marginBottom: 18 }}>
                                <div className="flex justify-between items-center" style={{ marginBottom: 6 }}>
                                    <div className="flex items-center gap-2">
                                        <FIcon k={card.key} size={36} color={C.textMute} />
                                        <span style={{ fontSize: 14, fontWeight: 600, color: C.textSub, marginTop: 2 }}>{card.label}</span>
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{card.count}</span>
                                </div>
                                <div style={{ height: 3, borderRadius: 99, background: C.line }}>
                                    <div style={{ height: "100%", width: `${pct}%`, background: C.blue, borderRadius: 99, transition: "width 0.3s ease" }} />
                                </div>
                            </div>
                        );
                    })}

                    {upcoming.length > 0 && (
                        <div style={{ paddingTop: 14, borderTop: `1px solid ${C.line}`, marginTop: 2 }}>
                            <p style={{ fontSize: 10, fontWeight: 700, color: C.textMute, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 8px" }}>
                                Coming Soon
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {upcoming.map(f => (
                                    <span
                                        key={f.key}
                                        style={{ fontSize: 11, padding: "3px 10px", borderRadius: 6, background: C.bg, color: C.textMute, border: `1px solid ${C.line}` }}
                                    >
                                        {f.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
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
            <div style={{ minHeight: "100vh", background: C.bg }}>
                <div style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 32px 64px" }}>

                    <PageHeader
                        user={loggedInUser}
                        totalDocs={totalDocuments}
                        enabledTotal={enabledTotal}
                        isLoading={isLoading}
                    />

                    {(isLoading || statCards.length > 0) && (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${Math.max(statCards.length, 1)}, minmax(0,1fr))`,
                                gap: 16,
                                marginBottom: 20,
                            }}
                        >
                            {isLoading
                                ? Array.from({ length: 2 }).map((_, i) => (
                                    <div key={i} className="rounded-2xl animate-pulse" style={{ height: 148, background: C.surface, border: `1px solid ${C.line}` }} />
                                ))
                                : statCards.map(card => (
                                    <StatCardItem key={card.key} card={card} onClick={() => router.push(card.viewAllRoute)} />
                                ))
                            }
                        </div>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 256px", gap: 16 }}>
                        <DocsTable
                            docs={recentDocs}
                            isLoading={isLoading}
                            activeFilter={filter}
                            onFilterChange={setFilter}
                            roleFeatures={roleFeatures}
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