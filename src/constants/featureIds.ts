/**
 * Central place for feature item_ids used for gating.
 * These MUST match backend `purchased_plans[].item_id`.
 */
export const FEATURE_IDS = {
  SUB_LEASE: "sub_lease",
} as const;

export type FeatureId = (typeof FEATURE_IDS)[keyof typeof FEATURE_IDS];
