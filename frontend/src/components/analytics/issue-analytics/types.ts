import type { PERIOD_OPTIONS, PRODUCT_TYPE_OPTIONS, VIEW_OPTIONS } from "./data";

// Values accepted by GET /api/analytics/issue and /issue/summary (analytics-service issue-analytics.controller).
export type AnalyticsPeriod = (typeof PERIOD_OPTIONS)[number];
export type ProductTypeFilter = (typeof PRODUCT_TYPE_OPTIONS)[number];
export type ProductType = Exclude<ProductTypeFilter, "ALL">;
export type AnalyticsView = (typeof VIEW_OPTIONS)[number];

export interface AnalyticsFilters {
  period: AnalyticsPeriod;
  productType: ProductTypeFilter;
}

// One row of the analytics.issue_analytics table, written by the Kafka consumer.
export interface IssueAnalyticsRecord {
  id: string;
  eventId: string;
  policyId: string;
  policyNumber: string;
  customerId: string;
  policyType: string;
  premiumAmount: string;
  startDate: string;
  endDate: string;
  insuranceCompanyName: string;
  productName: string;
  createdAt: string;
}

export interface IssueAnalyticsMeta {
  total: number;
  limit: number;
  offset: number;
  totalPages: number;
  currentPage: number;
  period: AnalyticsPeriod;
  productType: ProductType | null;
}

// GET /api/analytics/issue
export interface IssueAnalyticsResponse {
  success: true;
  data: IssueAnalyticsRecord[];
  meta: IssueAnalyticsMeta;
}

export interface IssueAnalyticsQuery extends AnalyticsFilters {
  page: number;
}

// Amounts arrive as fixed-2 strings ("921513.68").
export interface IssueAnalyticsTotals {
  totalPolicies: number;
  totalPremium: string;
  averagePremium: string;
}

export interface CompanyBreakdownItem {
  insuranceCompanyName: string;
  totalPolicies: number;
  totalPremium: string;
}

export interface ProductBreakdownItem {
  productName: string;
  totalPolicies: number;
  totalPremium: string;
}

export interface IssueAnalyticsSummary {
  filters: {
    period: AnalyticsPeriod;
    productType: ProductType | null;
  };
  totals: IssueAnalyticsTotals;
  byInsuranceCompany: CompanyBreakdownItem[];
  byProduct: ProductBreakdownItem[];
}

// GET /api/analytics/issue/summary
export interface IssueAnalyticsSummaryResponse {
  success: true;
  data: IssueAnalyticsSummary;
}

// Row shape shared by both breakdown tables.
export interface BreakdownRow {
  name: string;
  totalPolicies: number;
  totalPremium: string;
}

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}
