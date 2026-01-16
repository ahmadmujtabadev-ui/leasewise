export type EstoppelStatus = "Initial" | "Setup" | "Draft" | "In Review" | "Finalize";

export interface StatusConfig {
  label: string;
  color: string;
  route: (id: string) => string;
}


export const STATUS_CONFIG: Record<string, StatusConfig> = {
  initial: {
    label: "Initial",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    route: (id) => `/dashboard/pages/estoppel/${id}/initial`,
  },
  setup: {
    label: "Setup",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    route: (id) => `/dashboard/pages/estoppel/${id}/setup`,
  },
  draft: {
    label: "Draft",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    route: (id) => `/dashboard/pages/estoppel/draft/${id}`,
  },
   signature: {
    label: "Signature",
    color: "bg-green-100 text-green-800 border-red-200",
    route: (id) => `/dashboard/pages/estoppel/signature/${id}`,
  },
  
  review: {
    label: "In Review",
    color: "bg-green-100 text-green-800 border-green-200",
    route: (id) => `/dashboard/pages/estoppel/${id}/review`,
  },
  finalize: {
    label: "Finalize",
    color: "bg-indigo-100 text-indigo-800 border-indigo-200",
    route: (id) => `/dashboard/pages/estoppel/execute/${id}`,
  },
};


export function getStatusConfig(status?: string): StatusConfig {
  const normalized = (status || "draft").toLowerCase().trim();
    if (normalized.includes("signature")) return STATUS_CONFIG.signature;
  if (normalized.includes("initial")) return STATUS_CONFIG.initial;
  if (normalized.includes("setup")) return STATUS_CONFIG.setup;
  if (normalized.includes("review")) return STATUS_CONFIG.review;
  if (normalized.includes("final")) return STATUS_CONFIG.finalize;
  
  return STATUS_CONFIG.draft;
}

export function getEstoppelRoute(estoppelId: string, status?: string): string {
  const config = getStatusConfig(status);
  return config.route(estoppelId);
}

export function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return "—";
  }
}

export function formatUpdatedAt(dateString?: string): string {
  if (!dateString) return "—";
  
  try {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return "—";
  }
}