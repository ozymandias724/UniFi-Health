import { useEffect, useMemo, useRef, useState } from "react";

import type { DataResult } from "../types/dataResult";

type AnnualFetcher<T> = (year: number, signal: AbortSignal) => Promise<T>;

type AnnualResults<T> = Partial<Record<number, DataResult<T>>>;

export function useAnnualData<T>(
  years: readonly number[],
  fetcher: AnnualFetcher<T>,
): AnnualResults<T> {
  const yearsKey = [...new Set(years)].sort((a, b) => a - b).join(",");

  const requestedYears = useMemo(
    () => (yearsKey ? yearsKey.split(",").map(Number) : []),
    [yearsKey],
  );

  const [results, setResults] = useState<AnnualResults<T>>({});

  const cache = useRef<AnnualResults<T>>({});
  const pending = useRef(new Map<number, AbortController>());

  // Cancel all outstanding requests when the hook unmounts.
  useEffect(() => {
    const requests = pending.current;

    return () => {
      for (const controller of requests.values()) {
        controller.abort();
      }

      requests.clear();
    };
  }, []);

  // Reconcile outstanding requests with the requested reporting years.
  useEffect(() => {
    const requested = new Set(requestedYears);

    for (const [year, controller] of pending.current) {
      if (!requested.has(year)) {
        controller.abort();
        pending.current.delete(year);
      }
    }

    for (const year of requestedYears) {
      if (cache.current[year] || pending.current.has(year)) {
        continue;
      }

      const controller = new AbortController();
      pending.current.set(year, controller);

      function complete(result: DataResult<T>) {
        if (controller.signal.aborted) return;

        pending.current.delete(year);
        if (result.status === "success") {
          cache.current[year] = result;
        }

        setResults((previous) => ({
          ...previous,
          [year]: result,
        }));
      }

      fetcher(year, controller.signal)
        .then((data) => {
          complete({ status: "success", data });
        })
        .catch((error) => {
          complete({
            status: "error",
            error: error instanceof Error ? error : new Error(String(error)),
          });
        });
    }
  }, [requestedYears, fetcher]);

  // Expose only the currently requested reporting years.
  return useMemo(() => {
    const current: AnnualResults<T> = {};

    for (const year of requestedYears) {
      current[year] = results[year] ?? { status: "loading" };
    }

    return current;
  }, [requestedYears, results]);
}
