import { ReviewClause } from "@/types/assignments";

interface PendingActionsProps {
  clause: ReviewClause;
  onEdit: () => void;
  onApprove: () => Promise<void>;
  loading: boolean;
}

/**
 * Actions for pending clauses
 */
export const PendingActions: React.FC<PendingActionsProps> = ({
  clause,
  onEdit,
  onApprove,
  loading,
}) => (
  <>
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200">
      {clause.status}
    </span>

    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onEdit();
      }}
      className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
    >
      Edit
    </button>

    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        await onApprove();
      }}
      className="h-8 px-3 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
      disabled={loading}
    >
      Approve
    </button>
  </>
);