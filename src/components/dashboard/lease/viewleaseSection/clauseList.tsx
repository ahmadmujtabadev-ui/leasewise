/* eslint-disable @typescript-eslint/no-explicit-any */

// components/ClausesList.tsx
import React from "react";
import { ClauseCard } from "@/components/dashboard/lease/utils/ClauseCard";
import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";

interface ClausesListProps {
  clauses: any[];
  section: string;
  onClauseClick: (clause: any) => void;
  onClick?: () => void; // ✅ Made optional
}

export const ClausesList: React.FC<ClausesListProps> = ({
  clauses,
  section,
  onClauseClick,
}) => {
  console.log("clause section 21", section)

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200">Lease Clauses</h2>
      <p className="text-sm text-gray-500 mb-6">{clauses.length} clauses</p>

      <h3 className="text-lg font-semibold text-gray-900 mb-4 mt-2">{section}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      {clauses.map((clause) => {
        const key = clauseKey(clause);
        return (
          <div key={key} className="relative">
            <ClauseCard
              clause={clause}
              accepting={false}
              onOpenDetails={onClauseClick}
            />
            {clause.status === "approved" && (
              <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
            {clause.status === "rejected" && (
              <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>
        );
      })}
              </div>

    </div>
  );
};

