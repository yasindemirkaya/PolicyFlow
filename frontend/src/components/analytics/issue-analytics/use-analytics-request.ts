"use client";

import { useEffect, useState } from "react";

export type RequestState<T> =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "success"; data: T };

interface SettledRequest<T> {
  key: string;
  data?: T;
  error?: unknown;
  failed: boolean;
}

// Runs `fetcher(query)` whenever the query changes, aborting the previous request.
// `fetcher` must be a stable (module-level) function. Loading is derived from whether
// the last settled response belongs to the current query, so no state is reset synchronously.
export function useAnalyticsRequest<Q, T>(
  fetcher: (query: Q, signal: AbortSignal) => Promise<T>,
  query: Q,
): { state: RequestState<T>; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledRequest<T> | null>(null);

  const requestKey = `${JSON.stringify(query)}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    const currentQuery = JSON.parse(requestKey.slice(0, requestKey.lastIndexOf("#"))) as Q;

    fetcher(currentQuery, controller.signal)
      .then((data) => {
        setSettled({ key: requestKey, data, failed: false });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setSettled({ key: requestKey, error, failed: true });
      });

    return () => controller.abort();
  }, [fetcher, requestKey]);

  let state: RequestState<T> = { status: "loading" };

  if (settled?.key === requestKey) {
    state = settled.failed
      ? { status: "error", error: settled.error }
      : { status: "success", data: settled.data as T };
  }

  return { state, retry: () => setAttempt((value) => value + 1) };
}
