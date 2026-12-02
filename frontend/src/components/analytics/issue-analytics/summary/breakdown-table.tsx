import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReactNode } from "react";

import type { BreakdownRow } from "../types";
import { formatCurrency, formatNumber, formatPercent, getShare } from "../utils";

interface BreakdownTableProps {
  title: string;
  columns: {
    name: string;
    policies: string;
    premium: string;
    share: string;
  };
  rows: BreakdownRow[];
  totalPremium: string;
  // Rendered as the only row while loading, on error or when `rows` is empty.
  status: ReactNode;
}

const headerCellClassName =
  "py-3 pe-4 text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400";

// Policies and premium per company / product, with each row's share of the total premium.
export default function BreakdownTable({
  title,
  columns,
  rows,
  totalPremium,
  status,
}: BreakdownTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
      <h4 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-800 sm:px-5 dark:border-gray-800 dark:text-white/90">
        {title}
      </h4>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
            <TableRow>
              <TableCell
                isHeader
                className={`${headerCellClassName} ps-4 text-start sm:ps-5`}
              >
                {columns.name}
              </TableCell>
              <TableCell isHeader className={`${headerCellClassName} text-end`}>
                {columns.policies}
              </TableCell>
              <TableCell isHeader className={`${headerCellClassName} text-end`}>
                {columns.premium}
              </TableCell>
              <TableCell
                isHeader
                className={`${headerCellClassName} text-start sm:pe-5`}
              >
                {columns.share}
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="px-4 py-10 text-center">
                  {status}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const share = getShare(row.totalPremium, totalPremium);

                return (
                  <TableRow key={row.name}>
                    <TableCell className="py-3 ps-4 pe-4 text-sm font-medium text-gray-800 sm:ps-5 dark:text-white/90">
                      {row.name}
                    </TableCell>

                    <TableCell className="py-3 pe-4 text-end text-sm text-gray-500 tabular-nums dark:text-gray-400">
                      {formatNumber(row.totalPolicies)}
                    </TableCell>

                    <TableCell className="py-3 pe-4 text-end text-sm font-medium whitespace-nowrap text-gray-800 tabular-nums dark:text-white/90">
                      {formatCurrency(row.totalPremium)}
                    </TableCell>

                    <TableCell className="py-3 pe-4 sm:pe-5">
                      <div className="flex min-w-36 items-center gap-3">
                        <div
                          className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
                            style={{ width: `${Math.min(share, 1) * 100}%` }}
                          />
                        </div>

                        <span className="w-12 text-end text-xs text-gray-500 tabular-nums dark:text-gray-400">
                          {formatPercent(share)}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
