import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api-client";
import { useTranslations } from "next-intl";

import type { RequestState } from "./use-analytics-request";

interface RequestStatusProps {
  state: RequestState<unknown>;
  emptyMessage: string;
  onRetry: () => void;
}

// Loading / error / empty message shown in place of table rows or summary content.
export default function RequestStatus({
  state,
  emptyMessage,
  onRetry,
}: RequestStatusProps) {
  const t = useTranslations("policyFlow.issueAnalytics");

  if (state.status === "loading") {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Spinner className="size-5 text-brand-500" />
        {t("loading")}
      </span>
    );
  }

  if (state.status === "error") {
    const message =
      state.error instanceof ApiError && state.error.message
        ? state.error.message
        : t("requestFailed");

    return (
      <div className="flex flex-col items-center gap-3">
        <p role="alert" className="text-sm text-red-600 dark:text-red-500">
          {message}
        </p>

        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <span className="text-sm text-gray-500 dark:text-gray-400">
      {emptyMessage}
    </span>
  );
}
