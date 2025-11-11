// components/dashboard/lease/utils/ClauseCard.tsx
import React from "react";
import { AlertCircle, CheckCircle2, Clock, MessageSquare, XCircle } from "lucide-react";
import { Clause } from "@/types/lease";

// ✅ Updated interface with optional props
interface ClauseCardProps {
  clause: Clause;
  onClick?: () => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onComment?: (id: string, text: string) => void;
  accepting?: boolean;
  onOpenDetails?: (clause: Clause) => void;
}

const getStatusStyle = (status?: string) => {
  if (status === "approved") return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
  if (status === "pending") return <Clock className="w-4 h-4 text-yellow-500" />;
  if (status === "rejected") return <XCircle className="w-4 h-4 text-rose-500" />;
  if (status === "need-review") return <AlertCircle className="w-4 h-4 text-orange-500" />;
  return <Clock className="w-4 h-4 text-yellow-500" />;
};

export const ClauseCard: React.FC<ClauseCardProps> = ({
  clause,
  onClick,
  onOpenDetails,
}) => {
  const compmentCount = clause.comments?.length || 0;
  const handleClick = () => {
    if (onOpenDetails) {
      onOpenDetails(clause);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div onClick={handleClick} className="border hover:border-[#EFF6FF] border-gray-200 rounded-lg p-5 hover:shadow-md hover:bg-[#EFF6FF] transition-all cursor-pointer w-full h-[140px] flex flex-col">
      <div className="flex items-start justify-between gap-4 mb-3 flex-1">
        <div className="flex-1 min-w-0 pr-2 overflow-hidden">
          <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2">
            {clause.current_version || clause.clause_details ||  clause.title || clause.name || "Untitled Clause"}
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">
          {/* {clause.clause_details || clause.current_version} */}
        </p>
        
        </div>
        <div className="flex-shrink-0">
          {getStatusStyle(clause.status)}
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-3">
          {commentCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-gray-600">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{commentCount}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};