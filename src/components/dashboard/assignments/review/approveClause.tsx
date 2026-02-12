import { ClauseStatus } from "@/types/assignments";

interface ApprovedActionsProps {
  status: ClauseStatus;
  onEdit: () => void;
}

/**
 * Actions for approved clauses
 */
export const ApprovedActions: React.FC<ApprovedActionsProps> = ({ status, onEdit }) => (
  <div className="flex items-center gap-2">
    <span className="text-[13px] rounded-full p-2 bg-[#DCFCE7] font-medium text-[#166534]">{status}</span>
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
  </div>
);
