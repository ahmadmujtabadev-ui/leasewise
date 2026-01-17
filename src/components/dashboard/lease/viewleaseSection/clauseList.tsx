/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
import Pill from "@/components/ui/Pill";
import { AlertTriangle, MessageSquare } from "lucide-react";
import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";
import { RootState } from "@/redux/store";

interface ClausesListProps {
  clauses: any[];
  section: string;
  onClauseClick: (clause: any) => void;
  onApproveClause?: (clause: any) => void;
  onEditClause?: (clause: any) => void;
  onCommentClause?: (clause: any) => void;
  onsubmit?: (clause: any) => void;
  isLoading?: boolean;
}

const statusLabel = (raw?: string) => {
  const s = (raw || "").toLowerCase();
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Needs Review";
  if (s === "pending") return "Pending";
  return raw || "Pending";
};

const statusTone = (raw?: string) => {
  const s = (raw || "").toLowerCase();
  if (s === "approved") return "green";
  if (s === "rejected") return "red";
  if (s === "pending") return "yellow";
  return "blue";
};

const riskTone = (raw?: string) => {
  const r = (raw || "").toLowerCase();
  if (r === "high") return "red";
  if (r === "medium") return "yellow";
  return "green";
};

export const ClausesList: React.FC<ClausesListProps> = ({
  clauses,
  section,
  onApproveClause,
  onEditClause,
  onCommentClause,
  onsubmit,
  isLoading = false,
}) => {
  console.log("clause", clauses)
  // filters like the old ClauseTable
  const dispatch = useAppDispatch()
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [riskFilter, setRiskFilter] = useState("All Risk Levels");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const allCategories = useMemo(() => {
    const set = new Set<string>();
    clauses.forEach((c) => {
      const cat = c.category || c.section || section || "Other";
      set.add(cat);
    });
    return Array.from(set);
  }, [clauses, section]);

  const filtered = useMemo(
    () =>
      clauses.filter((c) => {
        const status = (c.status || "").toLowerCase();
        const risk = (c.risk || "").toLowerCase();
        const category = (c.category || c.section || section || "Other").toLowerCase();

        const okStatus =
          statusFilter === "All Status" ||
          status === statusFilter.toLowerCase();

        const okRisk =
          riskFilter === "All Risk Levels" ||
          risk === riskFilter.toLowerCase();

        const okCategory =
          categoryFilter === "All Categories" ||
          category === categoryFilter.toLowerCase();

        return okStatus && okRisk && okCategory;
      }),
    [clauses, statusFilter, riskFilter, categoryFilter, section]
  );

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch, loggedInUser?.role]);

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Lease Clauses ({clauses.length})
            </h2>
            <p className="text-xs text-gray-500">
              {section ? `Clauses in ${section}` : "Review lease clauses"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md bg-white"
              disabled={isLoading}
            >
              <option>All Status</option>
              <option>Approved</option>
              <option>Pending</option>
              <option>Rejected</option>
            </select>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md bg-white"
              disabled={isLoading}
            >
              <option>All Risk Levels</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md bg-white"
              disabled={isLoading}
            >
              <option>All Categories</option>
              {allCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-xs font-semibold text-gray-600 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">Clause</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Risk</th>
                <th className="px-4 py-3 text-left">Last Edited</th>
                <th className="px-4 py-3 text-left">Comments</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((clause) => {
                const key = clauseKey(clause);
                const name =
                  clause.name ||
                  clause.title ||
                  clause.bullet_title ||
                  "Untitled clause";

                const subline =
                  clause.category ||
                  clause.section ||
                  clause.section_key ||
                  section;

                const lastEdited =
                  clause.updated_at ||
                  clause.last_edited ||
                  clause.created_at ||
                  "";

                const commentsCount =
                  clause.commentsUnresolved ??
                  (Array.isArray(clause.comments)
                    ? clause.comments.length
                    : 0);

                return (
                  <tr
                    key={key}
                    className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => onEditClause?.(clause)}
                  >
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-gray-900">{name}</div>
                      {subline && (
                        <div className="text-xs text-gray-500">{subline}</div>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <Pill tone={statusTone(clause.status)}>
                        {statusLabel(clause.status)}
                      </Pill>
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="inline-flex items-center gap-1.5">
                        {String(clause.risk || "").toLowerCase() === "high" && (
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                        )}
                        <Pill tone={riskTone(clause.risk)}>
                          {clause.risk || "Low"}
                        </Pill>
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top text-xs text-gray-600">
                      {lastEdited
                        ? new Date(lastEdited).toLocaleString()
                        : "—"}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="inline-flex items-center gap-1 text-xs text-gray-700">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>
                          {commentsCount > 0
                            ? `${commentsCount} unresolved`
                            : "0"}
                        </span>
                      </div>
                    </td>

                    <td
                      className="px-4 py-3 align-top"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onApproveClause?.(clause)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-emerald-500 text-white hover:bg-emerald-600"
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditClause?.(clause)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-gray-300 hover:bg-gray-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => onCommentClause?.(clause)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-gray-300 hover:bg-gray-50"
                        >
                          Comment
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-6 text-center text-xs text-gray-500"
                    colSpan={6}
                  >
                    No clauses match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onsubmit}
          // disabled={isSubmittingLoi}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium
               bg-[#2D8EEF] text-white 
               disabled:opacity-60 shadow-sm"
        >
          {loggedInUser?.role === "landlord" ? "Send To Tenant" : " Send To Landlord"}
        </button>
      </div>
    </>
  );
};
