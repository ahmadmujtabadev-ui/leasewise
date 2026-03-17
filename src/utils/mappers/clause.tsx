/* eslint-disable @typescript-eslint/no-explicit-any */

export type BulletKey = {
  section: string;
  bullet_number: string;
  type?: string;
};

export function exhibitPayload(clause: any): BulletKey {
  if (clause?.category === "EXHIBITS" || clause?.categoryName === "EXHIBITS") {
    return {
      type: "Exhibits",
      section: clause.exhibit_title ?? "",  
      bullet_number: clause.historyKey ?? "", 
    };
  }

  return {
    section: clause?.section ?? clause?.categoryName ?? "",
    bullet_number: clause?.bullet_number ?? clause?.name ?? "",
  };
}