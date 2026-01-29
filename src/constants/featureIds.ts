/**
 * Central place for feature item_ids used for gating.
 * These MUST match backend `purchased_plans[].item_id`.
 */
export const FEATURE_IDS = {
  SUB_LEASE: "sub_lease",
  DRAFT_LOI: "addon_loi",
  REVIEW_LEASE: "review_lease",
  DRAFT_LEASE: "draft_lease",
  ASSIGNMENT:'assignment_amendment',
  EVICTION:"eviction",
  ESTOPPEL :"addon_estoppel",
  STORAGE:"addon_storage",
  LEGAL_NOTICE:"demand_letter"
} as const;

export type FeatureId = (typeof FEATURE_IDS)[keyof typeof FEATURE_IDS];
