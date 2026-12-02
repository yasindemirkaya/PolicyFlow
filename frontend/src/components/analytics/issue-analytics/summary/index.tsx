"use client";

import { useTranslations } from "next-intl";

import RequestStatus from "../request-status";
import type { AnalyticsFilters } from "../types";
import { useAnalyticsRequest } from "../use-analytics-request";
import { fetchIssueAnalyticsSummary, formatCurrency, formatNumber } from "../utils";
import BreakdownTable from "./breakdown-table";
import StatTile from "./stat-tile";

// Totals and per-company / per-product breakdowns from GET /api/analytics/issue/summary.
export default function SummaryView({ period, productType }: AnalyticsFilters) {
  const t = useTranslations("policyFlow.issueAnalytics");

  const { state, retry } = useAnalyticsRequest(fetchIssueAnalyticsSummary, {
    period,
    productType,
  });

  const summary = state.status === "success" ? state.data : null;
  const isLoading = state.status === "loading";
  const totalPremium = summary?.totals.totalPremium ?? "0";

  const status = (
    <RequestStatus
      state={state}
      emptyMessage={t("empty")}
      onRetry={retry}
    />
  );

  const breakdownColumns = {
    policies: t("summary.columns.policies"),
    premium: t("summary.columns.premium"),
    share: t("summary.columns.share"),
  };

  const tiles = [
    {
      key: "totalPolicies",
      value: summary ? formatNumber(summary.totals.totalPolicies) : "–",
    },
    {
      key: "totalPremium",
      value: summary ? formatCurrency(summary.totals.totalPremium) : "–",
    },
    {
      key: "averagePremium",
      value: summary ? formatCurrency(summary.totals.averagePremium) : "–",
    },
  ] as const;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {tiles.map((tile) => (
          <StatTile
            key={tile.key}
            label={t(`summary.${tile.key}`)}
            value={tile.value}
            isLoading={isLoading}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
        <BreakdownTable
          title={t("summary.byInsuranceCompany")}
          columns={{ name: t("summary.columns.insuranceCompany"), ...breakdownColumns }}
          rows={(summary?.byInsuranceCompany ?? []).map((item) => ({
            name: item.insuranceCompanyName,
            totalPolicies: item.totalPolicies,
            totalPremium: item.totalPremium,
          }))}
          totalPremium={totalPremium}
          status={status}
        />

        <BreakdownTable
          title={t("summary.byProduct")}
          columns={{ name: t("summary.columns.product"), ...breakdownColumns }}
          rows={(summary?.byProduct ?? []).map((item) => ({
            name: item.productName,
            totalPolicies: item.totalPolicies,
            totalPremium: item.totalPremium,
          }))}
          totalPremium={totalPremium}
          status={status}
        />
      </div>
    </div>
  );
}
