import type { BadgeProps } from "@/components/ui/badge";

export const PERIOD_OPTIONS = ["1d", "7d", "30d"] as const;

// "ALL" means the productType query parameter is omitted.
export const PRODUCT_TYPE_OPTIONS = ["ALL", "VEHICLE", "HOME", "HEALTH"] as const;

// Tabs: the detailed policy list and the summary built from /issue/summary.
export const VIEW_OPTIONS = ["details", "summary"] as const;

export const DEFAULT_PERIOD = "7d" satisfies (typeof PERIOD_OPTIONS)[number];

// The list endpoint accepts 1–100 (default 20).
export const PAGE_SIZE = 10;

export const PRODUCT_TYPE_BADGE_COLORS: Record<string, BadgeProps["color"]> = {
  VEHICLE: "primary",
  HOME: "warning",
  HEALTH: "success",
};
