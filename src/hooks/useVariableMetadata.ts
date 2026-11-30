import { useEffect, useState } from "react";
import { fetchVariableMetadata } from "../services/universityData";

import type { VariableMetadata } from "../types/metadata";
import type { DataResult } from "../types/dataResult";

export function useVariableMetadata(): DataResult<
  Record<string, VariableMetadata>
> {
  const [metadata, setMetadata] = useState<
    DataResult<Record<string, VariableMetadata>>
  >({ status: "loading" });

  // Load shared financial variable definitions.
  useEffect(() => {
    const controller = new AbortController();

    fetchVariableMetadata(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setMetadata({ status: "success", data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setMetadata({
          status: "error",
          error: error instanceof Error ? error : new Error(String(error)),
        });
      });

    return () => controller.abort();
  }, []);

  return metadata;
}
