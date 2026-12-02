"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  DEFAULT_PERIOD,
  PERIOD_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  VIEW_OPTIONS,
} from "./data";
import DetailsTable from "./details-table";
import FilterGroup from "./filter-group";
import SummaryView from "./summary";
import type { AnalyticsPeriod, ProductTypeFilter } from "./types";

// Shared filters on top; both views (policy list and summary) follow them.
export default function IssueAnalytics() {
  const t = useTranslations("policyFlow.issueAnalytics");

  const [period, setPeriod] = useState<AnalyticsPeriod>(DEFAULT_PERIOD);
  const [productType, setProductType] = useState<ProductTypeFilter>("ALL");

  // Remounting the list on a filter change resets it to page 1.
  const filterKey = `${period}:${productType}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-4 sm:flex-row sm:flex-wrap sm:items-end sm:gap-8 dark:bg-white/3">
        <FilterGroup
          label={t("filters.period")}
          options={PERIOD_OPTIONS.map((value) => ({
            value,
            label: t(`periods.${value}`),
          }))}
          value={period}
          onChange={setPeriod}
        />

        <FilterGroup
          label={t("filters.productType")}
          options={PRODUCT_TYPE_OPTIONS.map((value) => ({
            value,
            label: t(`productTypes.${value}`),
          }))}
          value={productType}
          onChange={setProductType}
        />
      </div>

      <Tabs defaultValue={VIEW_OPTIONS[0]}>
        <TabsList variant="line">
          {VIEW_OPTIONS.map((view) => (
            <TabsTrigger key={view} value={view}>
              {t(`tabs.${view}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* keepMounted: switching tabs keeps the list's page and avoids refetching. */}
        <TabsContent value="details" keepMounted>
          <DetailsTable
            key={filterKey}
            period={period}
            productType={productType}
          />
        </TabsContent>

        <TabsContent value="summary" keepMounted>
          <SummaryView period={period} productType={productType} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
