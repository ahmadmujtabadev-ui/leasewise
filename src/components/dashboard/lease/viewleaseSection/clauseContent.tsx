/* eslint-disable @typescript-eslint/no-explicit-any */

// components/ClauseContent.tsx
import React from "react";

interface ClauseContentProps {
  clause: any;
  isEditing: boolean;
  editedText: string;
  onEditChange: (text: string) => void;
}

export const ClauseContent: React.FC<ClauseContentProps> = ({
  clause,
  isEditing,
  editedText,
  onEditChange,
}) => {
  console.log("clause", clause)
  return (
    <div className="mb-6">
      {isEditing ? (
        <textarea
          value={editedText}
          onChange={(e) => onEditChange(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg text-sm text-gray-700 min-h-[100px]"
        />
      ) : (
        <p className="text-sm text-gray-700 leading-relaxed">
          {clause.clause_details || clause.current_version}
        </p>
      )}

        <div className="bg-blue-50 mt-3 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold">AI</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-blue-900 mb-2">AI Analysis</h4>
                      <p className="text-sm text-gray-800 leading-relaxed">
                        {clause.ai_suggested_clause_details || "No analysis available."}
                      </p>
                    </div>
                  </div>
                </div>
   
    </div>
  );
};