import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";

import { PRODUCT_TYPE_BADGE_COLORS } from "../data";
import type { IssueAnalyticsRecord } from "../types";
import { formatCurrency, formatDate, formatDateTime } from "../utils";

interface AnalyticsRowProps {
  record: IssueAnalyticsRecord;
  productTypeLabel: string;
}

const cellClassName = "py-3 pe-4 text-sm text-gray-500 dark:text-gray-400";

export default function AnalyticsRow({
  record,
  productTypeLabel,
}: AnalyticsRowProps) {
  return (
    <TableRow>
      <TableCell className="py-3 ps-4 pe-4 text-sm font-medium whitespace-nowrap text-gray-800 sm:ps-5 dark:text-white/90">
        {record.policyNumber}
      </TableCell>

      <TableCell className={cellClassName}>
        <Badge
          size="sm"
          color={PRODUCT_TYPE_BADGE_COLORS[record.policyType] ?? "gray"}
        >
          {productTypeLabel}
        </Badge>
      </TableCell>

      <TableCell className={cellClassName}>{record.productName}</TableCell>

      <TableCell className={cellClassName}>
        {record.insuranceCompanyName}
      </TableCell>

      <TableCell className="py-3 pe-4 text-end text-sm font-medium whitespace-nowrap text-gray-800 dark:text-white/90">
        {formatCurrency(record.premiumAmount)}
      </TableCell>

      <TableCell className={`${cellClassName} whitespace-nowrap`}>
        {formatDate(record.startDate)} – {formatDate(record.endDate)}
      </TableCell>

      <TableCell
        className={`${cellClassName} whitespace-nowrap sm:pe-5`}
      >
        {formatDateTime(record.createdAt)}
      </TableCell>
    </TableRow>
  );
}
