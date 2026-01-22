/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useEffect } from "react";
import { NextRouter } from "next/router";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { parseClausesData } from "@/components/dashboard/lease/utils/viewleaseSectionHelpers/clauseParser";

export const ALL_CLAUSES_SECTION = "all";

export const useSectionClauses = (
  router: NextRouter,
  dispatch: any,
  currentLease: any
) => {
  const leaseId = router.query.id;
  const sectionType = router.query.sectionType;

  const id = useMemo(() => {
    const raw = leaseId;
    const s = Array.isArray(raw) ? raw[0] : raw || "";
    return s.trim().replace(/[{}]/g, "");
  }, [leaseId]);

  const section = useMemo(() => {
    const raw = sectionType;
    const decoded = Array.isArray(raw) ? raw[0] : raw || "";
    return decodeURIComponent(decoded);
  }, [sectionType]);

  const isAllClauses = useMemo(() => {
    return section.toLowerCase() === ALL_CLAUSES_SECTION;
  }, [section]);

  useEffect(() => {
    if (!router.isReady || !id) return;
    if (currentLease?._id === id || currentLease?.id === id) return;
    dispatch(getLeaseDetailsById(id));
  }, [dispatch, router.isReady, id, currentLease?._id, currentLease?.id]);

  const clausesData = useMemo(() => {
    return parseClausesData(currentLease);
  }, [currentLease]);

  const allClausesCombined = useMemo(() => {
    if (!clausesData.allCategories.length) return [];
    
    const combined: any[] = [];
    clausesData.allCategories.forEach((categoryKey) => {
      const categoryClauses = clausesData.categories[categoryKey] || [];
      categoryClauses.forEach((clause: any) => {
        combined.push({
          ...clause,
          categoryName: categoryKey, 
        });
      });
    });
    
    return combined;
  }, [clausesData]);

  const displayClauses = useMemo(() => {
    if (isAllClauses) {
      return allClausesCombined;
    }

    if (clausesData.categories[section]) {
      return clausesData.categories[section];
    }
    
    const matchedKey = clausesData.allCategories.find(
      (key) => key.toLowerCase() === section.toLowerCase()
    );

    return matchedKey ? clausesData.categories[matchedKey] : [];
  }, [clausesData, section, isAllClauses, allClausesCombined]);

  const title = useMemo(() => {
    if (isAllClauses) {
      return "All Clauses";
    }
    return section || "Lease Clauses";
  }, [isAllClauses, section]);

  return {
    id,
    section,
    clausesData,
    displayClauses,
    title,
    isAllClauses, 
    allCategories: clausesData.allCategories, 
  };
};