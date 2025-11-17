/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/lease/viewleaseSection/clauseList.tsx
import React from "react";
import { AlertTriangle, MessageSquare } from "lucide-react";
import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";

interface ClausesListProps {
  clauses: any[];
  section: string;
  onClauseClick: (clause: any) => void;
  onApproveClause?: (clause: any) => void;
  onEditClause?: (clause: any) => void;
  onCommentClause?: (clause: any) => void;
}

const statusTone = (status?: string) => {
  const s = (status || "").toLowerCase();
  if (s === "approved") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "edited") return "bg-indigo-50 text-indigo-700 border-indigo-200";
  if (s === "ai suggested" || s === "ai_suggested")
    return "bg-sky-50 text-sky-700 border-sky-200";
  if (s === "needs review" || s === "need-review")
    return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-gray-50 text-gray-700 border-gray-200";
};

const riskTone = (risk?: string) => {
  const r = (risk || "").toLowerCase();
  if (r === "high") return "bg-red-50 text-red-700 border-red-200";
  if (r === "medium") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
};

export const ClausesList: React.FC<ClausesListProps> = ({
  clauses,
  section,
  onClauseClick,
  onApproveClause,
  onEditClause,
  onCommentClause,
}) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Lease Clauses</h2>
          <p className="text-sm text-gray-500">
            {clauses.length} clauses in <span className="font-medium">{section}</span>
          </p>
        </div>
      </div>

      {clauses.length === 0 ? (
        <div className="py-10 text-center text-sm text-gray-500">
          No clauses found for this section.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Clause</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Risk</th>
                <th className="px-4 py-3 text-left">Last Edited</th>
                <th className="px-4 py-3 text-left">Comments</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clauses.map((clause) => {
                const key = clauseKey(clause);
                const commentCount = clause.comments?.length || 0;
                const lastEditedRaw =
                  clause.last_edited_at ||
                  clause.updated_at ||
                  clause.lastEdited ||
                  clause.created_at;
                const lastEdited =
                  lastEditedRaw && !Number.isNaN(Date.parse(lastEditedRaw))
                    ? new Date(lastEditedRaw).toLocaleString()
                    : "—";

                const statusText =
                  clause.status === "ai_suggested" ? "AI Suggested" : clause.status || "Pending";
                const riskText = clause.risk || "Low";

                return (
                  <tr key={key} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => onClauseClick(clause)}
                        className="text-left"
                      >
                        <div className="font-medium text-gray-900 truncate max-w-xs">
                          {clause.name ||
                            clause.title ||
                            clause.current_version ||
                            clause.clause_details ||
                            "Untitled Clause"}
                        </div>
                        {clause.category && (
                          <div className="text-xs text-gray-500">{clause.category}</div>
                        )}
                      </button>
                    </td>

                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${statusTone(
                          clause.status
                        )}`}
                      >
                        {statusText}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="inline-flex items-center gap-1.5">
                        {riskText.toLowerCase() === "high" && (
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                        )}
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${riskTone(
                            riskText
                          )}`}
                        >
                          {riskText}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top text-gray-700 text-xs">
                      {lastEdited}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="inline-flex items-center gap-1 text-xs text-gray-600">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{commentCount}</span>
                        {clause.commentsUnresolved ? (
                          <span className="ml-1 px-1.5 py-0.5 rounded bg-red-50 text-red-700">
                            {clause.commentsUnresolved} unresolved
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top">
                      <div className="flex flex-wrap gap-2">
                        {onApproveClause && (
                          <button
                            type="button"
                            onClick={() => onApproveClause(clause)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-green-600 text-white hover:bg-green-700"
                          >
                            {clause.status === "approved" ? "Approved" : "Approve"}
                          </button>
                        )}

                        {onEditClause && (
                          <button
                            type="button"
                            onClick={() => onEditClause(clause)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-gray-300 hover:bg-gray-50"
                          >
                            Edit
                          </button>
                        )}

                        {onCommentClause && (
                          <button
                            type="button"
                            onClick={() => onCommentClause(clause)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-gray-300 hover:bg-gray-50"
                          >
                            Comment
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
