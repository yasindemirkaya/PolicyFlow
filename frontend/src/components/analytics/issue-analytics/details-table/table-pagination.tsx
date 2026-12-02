import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/icons";

interface TablePaginationProps {
  summary: string;
  pageLabel: string;
  previousLabel: string;
  nextLabel: string;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export default function TablePagination({
  summary,
  pageLabel,
  previousLabel,
  nextLabel,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: TablePaginationProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500 dark:text-gray-400">{summary}</p>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!canGoPrevious}
          onClick={onPrevious}
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
          {previousLabel}
        </Button>

        <span className="text-sm text-gray-700 dark:text-gray-300">
          {pageLabel}
        </span>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!canGoNext}
          onClick={onNext}
        >
          {nextLabel}
          <ChevronRightIcon className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  );
}
