import { apiGet } from "@/lib/api-client";

import { PAGE_SIZE } from "./data";
import type {
  AnalyticsFilters,
  IssueAnalyticsQuery,
  IssueAnalyticsResponse,
  IssueAnalyticsSummary,
  IssueAnalyticsSummaryResponse,
} from "./types";

function toFilterQuery({ period, productType }: AnalyticsFilters) {
  return {
    period,
    productType: productType === "ALL" ? undefined : productType,
  };
}

export function fetchIssueAnalytics(
  { page, ...filters }: IssueAnalyticsQuery,
  signal: AbortSignal,
): Promise<IssueAnalyticsResponse> {
  return apiGet<IssueAnalyticsResponse>("/api/analytics/issue", {
    query: {
      ...toFilterQuery(filters),
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    },
    signal,
  });
}

export async function fetchIssueAnalyticsSummary(
  filters: AnalyticsFilters,
  signal: AbortSignal,
): Promise<IssueAnalyticsSummary> {
  const response = await apiGet<IssueAnalyticsSummaryResponse>(
    "/api/analytics/issue/summary",
    { query: toFilterQuery(filters), signal },
  );

  return response.data;
}

// Formatting follows the purchase flow: Turkish locale, TRY, Istanbul time.
const currencyFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("tr-TR");

const percentFormatter = new Intl.NumberFormat("tr-TR", {
  style: "percent",
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});

export function formatCurrency(amount: string): string {
  const value = Number(amount);

  return Number.isFinite(value) ? currencyFormatter.format(value) : amount;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(ratio: number): string {
  return percentFormatter.format(ratio);
}

// Share of `part` in `total` (both amount strings), 0 when the total is empty.
export function getShare(part: string, total: string): number {
  const totalValue = Number(total);

  return totalValue > 0 ? Number(part) / totalValue : 0;
}

// `date` columns arrive as "YYYY-MM-DD"; parse as UTC so the day never shifts.
export function formatDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);

  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
}
