"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { PAGE_SIZE, PRODUCT_TYPE_OPTIONS } from "../data";
import RequestStatus from "../request-status";
import type { AnalyticsFilters, ProductTypeFilter } from "../types";
import { useAnalyticsRequest } from "../use-analytics-request";
import { fetchIssueAnalytics } from "../utils";
import AnalyticsRow from "./analytics-row";
import TablePagination from "./table-pagination";

const COLUMNS = [
  "policyNumber",
  "productType",
  "product",
  "insuranceCompany",
  "premium",
  "coverage",
  "issuedAt",
] as const;

const headerCellClassName =
  "py-3 pe-4 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400";

// Paginated policy list from GET /api/analytics/issue.
// The parent remounts it (via `key`) when the filters change, which resets the page to 1.
export default function DetailsTable({ period, productType }: AnalyticsFilters) {
  const t = useTranslations("policyFlow.issueAnalytics");

  const [page, setPage] = useState(1);

  const { state, retry } = useAnalyticsRequest(fetchIssueAnalytics, {
    period,
    productType,
    page,
  });

  const records = state.status === "success" ? state.data.data : [];
  const total = state.status === "success" ? state.data.meta.total : 0;
  const totalPages =
    state.status === "success" ? Math.max(state.data.meta.totalPages, 1) : 1;
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
            <TableRow>
              {COLUMNS.map((column, index) => (
                <TableCell
                  key={column}
                  isHeader
                  className={`${headerCellClassName} ${
                    index === 0 ? "ps-4 sm:ps-5" : ""
                  } ${column === "premium" ? "text-end" : ""} ${
                    index === COLUMNS.length - 1 ? "sm:pe-5" : ""
                  }`}
                >
                  {t(`columns.${column}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {records.map((record) => (
              <AnalyticsRow
                key={record.id}
                record={record}
                productTypeLabel={
                  PRODUCT_TYPE_OPTIONS.includes(
                    record.policyType as ProductTypeFilter,
                  )
                    ? t(`productTypes.${record.policyType}`)
                    : record.policyType
                }
              />
            ))}

            {records.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS.length}
                  className="px-4 py-12 text-center"
                >
                  <RequestStatus
                    state={state}
                    emptyMessage={t("empty")}
                    onRetry={retry}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {state.status === "success" && total > 0 && (
        <TablePagination
          summary={t("pagination.summary", { from, to, total })}
          pageLabel={t("pagination.page", {
            current: page,
            total: totalPages,
          })}
          previousLabel={t("pagination.previous")}
          nextLabel={t("pagination.next")}
          canGoPrevious={page > 1}
          canGoNext={page < totalPages}
          onPrevious={() => setPage(page - 1)}
          onNext={() => setPage(page + 1)}
        />
      )}
    </div>
  );
}
