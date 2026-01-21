// src/components/billing/iconMap.tsx
import React from "react";
import {
  Bell,
  Cloud,
  FileText,
  BadgeCheck,
  Pencil,
  Mail,
  Shuffle,
  Gavel,
  Search,
} from "lucide-react";
import type { BillingProduct } from "@/types/billing";

export const ProductIcon: React.FC<{ iconKey: BillingProduct["iconKey"] }> = ({ iconKey }) => {
  const cls = "h-5 w-5 text-blue-600";
  switch (iconKey) {
    case "file_search":
      return <Search className={cls} />;
    case "edit":
      return <Pencil className={cls} />;
    case "mail":
      return <Mail className={cls} />;
    case "shuffle":
      return <Shuffle className={cls} />;
    case "gavel":
      return <Gavel className={cls} />;
    case "file_text":
      return <FileText className={cls} />;
    case "badge_check":
      return <BadgeCheck className={cls} />;
    case "bell":
      return <Bell className={cls} />;
    case "cloud":
      return <Cloud className={cls} />;
  }
};
