export const norm = (s?: string) => (s || "").trim().toLowerCase();

export const truncateWords = (text: string | undefined, limit: number) => {
  if (!text) return "—";
  const words = text.trim().split(/\s+/);
  return words.length > limit ? `${words.slice(0, limit).join(" ")}...` : text;
};

export const capitalize = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");