/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useEffect } from "react";
import { NextRouter } from "next/router";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { useLeaseClausesData, EXHIBITS_CATEGORY } from "./useLeaseClausesData";

export const ALL_CLAUSES_SECTION = "all";

export const useSectionClauses = (
  router: NextRouter,
  dispatch: any,
  currentLease: any
) => {
  const clausesData = useLeaseClausesData(currentLease);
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
    return decoded ? decodeURIComponent(decoded) : ALL_CLAUSES_SECTION;
  }, [sectionType]);

  const isAllClauses = useMemo(() => {
    return String(section).toLowerCase() === ALL_CLAUSES_SECTION;
  }, [section]);

  // ✅ fetch lease if not already loaded
  useEffect(() => {
    if (!router.isReady || !id) return;
    if (currentLease?._id === id || currentLease?.id === id) return;
    dispatch(getLeaseDetailsById(id));
  }, [dispatch, router.isReady, id, currentLease?._id, currentLease?.id]);

  const allClausesCombined = useMemo(() => {
    const keys = clausesData.allCategories || [];
    const combined: any[] = [];

    keys.forEach((categoryKey) => {
      const list = clausesData.categories?.[categoryKey] || [];
      list.forEach((clause: any) => {
        combined.push({ ...clause, categoryName: categoryKey });
      });
    });

    return combined;
  }, [clausesData]);

  const displayClauses = useMemo(() => {
    if (!clausesData?.categories) return [];

    // ✅ EXHIBITS section
    if (String(section).toLowerCase() === EXHIBITS_CATEGORY.toLowerCase()) {
      return clausesData.categories[EXHIBITS_CATEGORY] || [];
    }

    // ✅ ALL section
    if (isAllClauses) {
      return allClausesCombined;
    }

    // ✅ exact match
    if (clausesData.categories[section]) return clausesData.categories[section];

    // ✅ case-insensitive match
    const matchedKey = clausesData.allCategories.find(
      (k) => k.toLowerCase() === String(section).toLowerCase()
    );

    return matchedKey ? clausesData.categories[matchedKey] : [];
  }, [clausesData, section, isAllClauses, allClausesCombined]);

  const title = useMemo(() => {
    if (isAllClauses) return "All Clauses";
    return section || "Lease Clauses";
  }, [isAllClauses, section]);

  return {
    id,
    section,
    displayClauses,
    title,
    isAllClauses,
    allCategories: clausesData.allCategories,
  };
};