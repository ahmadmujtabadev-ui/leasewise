import React from "react";
import { useRouter } from "next/router";
import { getEstoppelRoute, getStatusConfig } from "@/utils/estoppels/estoppelRouting";

type Props = {
  status?: string;
  estoppelId: string;
  onClick?: () => void;
  disabled?: boolean;
};

export default function EstoppelStatusBadge({ 
  status, 
  estoppelId, 
  onClick,
  disabled = false 
}: Props) {
  console.log("status", status)
  const router = useRouter();
  const config = getStatusConfig(status);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (disabled) return;
    
    if (onClick) {
      onClick();
      return;
    }

    // Navigate to appropriate page based on status
    const route = getEstoppelRoute(estoppelId, status);
    router.push(route);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={[
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        "transition-all duration-200",
        !disabled && "hover:shadow-md hover:scale-105 cursor-pointer",
        !disabled && "focus:outline-none focus:ring-2 focus:ring-offset-1",
        disabled && "opacity-50 cursor-not-allowed",
        config.color,
      ].join(" ")}
      title={disabled ? "" : `Click to open ${config.label} page`}
    >
      {status}
    </button>
  );
}