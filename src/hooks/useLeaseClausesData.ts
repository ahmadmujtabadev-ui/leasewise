/* eslint-disable @typescript-eslint/no-explicit-any */
import { parseClausesData } from "@/components/dashboard/lease/utils/viewleaseSectionHelpers/clauseParser";
import { buildExhibitNestedClauses } from "@/utils/normalizeexhibits";
import { useMemo } from "react";

export const EXHIBITS_CATEGORY = "EXHIBITS";

export type ClausesData = {
  categories: Record<string, any[]>;
  allCategories: string[];
  totalClausesCount: number;
};

export function useLeaseClausesData(currentLease: any): ClausesData {
  const base = useMemo(() => parseClausesData(currentLease), [currentLease]);  // catgories , all categories from clauses.history
  const exhibitNested = useMemo(() => buildExhibitNestedClauses(currentLease), [currentLease]); // all exhibits even nested

  return useMemo(() => {
    const categories: Record<string, any[]> = { ...(base.categories || {}) };
    const allCategories: string[] = [...(base.allCategories || [])];

    let totalClausesCount = allCategories.reduce(
      (sum, key) => sum + (categories[key]?.length || 0), 
      0
    );

    if (exhibitNested.length > 0) {
      // adds up the exhibits rows into the categories of clauses.history inside base. Now if exhibits are presents then the categories has exhibits data. 
      categories[EXHIBITS_CATEGORY] = exhibitNested;

      if (!allCategories.some((c) => c.toLowerCase() === EXHIBITS_CATEGORY.toLowerCase())) {
        allCategories.push(EXHIBITS_CATEGORY);
      }

      totalClausesCount += exhibitNested.length;
    }

    return { categories, allCategories, totalClausesCount };
  }, [base, exhibitNested]);
}