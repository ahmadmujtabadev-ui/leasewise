// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Empty state when no clauses are available
 */
export const EmptyState: React.FC = () => (
  <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
    <p className="text-[14px] text-gray-600 font-medium">No clauses available for review</p>
    <p className="text-[13px] text-gray-500 mt-1">
      Clauses were not returned by the API for this assignment.
    </p>
  </div>
);
