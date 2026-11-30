import { useEffect, useState } from "react";
import { fetchUniversityDirectory } from "../services/universityData";

import type { University } from "../types/university";
import type { DataResult } from "../types/dataResult";

interface DirectoryResult {
  year: number;
  result: DataResult<University[]>;
}

export function useUniversityDirectory(year: number): DataResult<University[]> {
  const [directory, setDirectory] = useState<DirectoryResult | null>(null);

  // Fetch the directory for the requested reporting year.
  useEffect(() => {
    const controller = new AbortController();

    fetchUniversityDirectory(year, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setDirectory({
          year,
          result: { status: "success", data },
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setDirectory({
          year,
          result: {
            status: "error",
            error: error instanceof Error ? error : new Error(String(error)),
          },
        });
      });

    return () => controller.abort();
  }, [year]);

  // Only expose results belonging to the requested year.
  return directory?.year === year ? directory.result : { status: "loading" };
}
