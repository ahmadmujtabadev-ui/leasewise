/* eslint-disable @typescript-eslint/no-explicit-any */

const EXHIBITS_CATEGORY = "EXHIBITS";

//this utility is to find the all exhibits data, even the nested ones and make them well structured for use.all exhibits rows
export function buildExhibitNestedClauses(currentLease: any) {
  const exhibits = currentLease?.lease_data?.ADMIN_MISC?.exhibits;
  console.log("exhibits 8", exhibits)
  if (!Array.isArray(exhibits) || exhibits.length === 0) return [];

  const rows: any[] = [];

  exhibits.forEach((ex: any, exIdx: number) => {
    const exhibitKey = ex?.exhibit_key || `exhibit_${exIdx}`;
    const exhibitTitle = ex?.title || "Untitled";
    const h = ex?.history && typeof ex.history === "object" ? ex.history : null;

    const keys = h ? Object.keys(h) : [];
    const orderedKeys = h
      ? [...keys.filter((k) => k === "Content"), ...keys.filter((k) => k !== "Content")]
      : ["Content"];

    orderedKeys.forEach((k: string, i: number) => {
      const entry = h?.[k] || {};
      const uniqueId = `${exhibitKey}:${k || i}`;

      rows.push({
        id: uniqueId,
        category: EXHIBITS_CATEGORY,
        categoryName: EXHIBITS_CATEGORY,
        title: k === "Content" ? `${exhibitKey} - ${exhibitTitle}` : `${exhibitKey} - ${exhibitTitle} - ${k}`,

        status: entry?.status || "pending",
        ai_score: Math.round(((entry?.ai_confidence_score ?? 0) as number) * 100),
        risk_level: entry?.risk || "Low",
        comments: entry?.comment || [],
        details: entry?.clause_details || entry?.current_version || ex?.content || "",

        exhibit_key: exhibitKey,
        exhibit_title: exhibitTitle,
        historyKey: k,

        // normalize for modal
        history: { Content: entry },
        raw_exhibit: ex,
        raw_history_entry: entry,
      });
    });
  });
  console.log("rows",rows)

  return rows;
}


