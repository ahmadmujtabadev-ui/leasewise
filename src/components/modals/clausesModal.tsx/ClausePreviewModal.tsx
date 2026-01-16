import React, { useRef } from 'react';
import { FileText, X } from 'lucide-react';

type PreviewClause = {
  id?: string | number;
  bullet_number?: string;
  name?: string;
  category?: string;
  text?: string;
  clause_details?: string;
  current_version?: string;
  status?: 'approved' | 'pending' | 'rejected';
  risk?: 'Low' | 'Medium' | 'High';
};

interface ClausePreviewModalProps {
  onClose: () => void;
  clauses?: PreviewClause[];
}

export default function ClausePreviewModal({
  onClose,
  clauses,
}: ClausePreviewModalProps) {
  const captureRef = useRef<HTMLDivElement>(null);

  // Group clauses by category
  const groupedClauses = (clauses || []).reduce((acc, clause) => {
    const category = clause.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(clause);
    return acc;
  }, {} as Record<string, PreviewClause[]>);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 backdrop-blur-sm bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-blue-50">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white rounded-lg p-2">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Preview your updated lease document</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto max-h-[calc(90vh-140px)] bg-gray-50">
          <div ref={captureRef} className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200">
            {/* Document Header */}
            <div className="text-center py-8 px-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900 mb-3">LEASE AMENDMENT</h1>
              <p className="text-sm text-gray-600">
                This document shows the amendment clauses with their current status
              </p>
            </div>

            {/* Document Content */}
            <div className="p-8">
              {/* Grouped clause layout by category */}
              <div className="space-y-6">
                {Object.entries(groupedClauses).map(([category, categoryClauseList]) => (
                  <div key={category} className="space-y-6">
                    {/* Clauses within this category */}
                    {categoryClauseList.map((clause, idx) => {
                      const key = (clause.id ?? idx).toString();
                      const displayTitle = clause.bullet_number || clause.name || `Clause #${idx + 1}`;
                      const hasText = typeof clause.current_version === 'string' && clause.current_version.length > 0;
                      const clauseNumber = idx + 1;

                      return (
                        <div key={key} className="border-b border-gray-200 pb-6 last:border-b-0">
                          {/* Clause header with numbering */}
                          <div className="mb-4">
                            <h3 className="font-bold text-gray-900 text-base">
                              {clauseNumber}. {displayTitle}
                            </h3>
                          </div>

                          {/* Clause content */}
                          {hasText && (
                            <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                {clause.current_version}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Document Footer */}
            <div className="px-8 py-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Document generated on {new Date().toLocaleDateString('en-US', { 
                    month: '2-digit', 
                    day: '2-digit', 
                    year: 'numeric' 
                  })}
                </p>
                {/* <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </button> */}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 text-sm font-medium transition-colors"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}