import { useQuery } from "@tanstack/react-query";
import { fetchVariableMetadata } from "../services/universityData";

import type { VariableMetadata } from "../types/metadata";
import type { DataResult } from "../types/dataResult";

export function useVariableMetadata(): DataResult<
  Record<string, VariableMetadata>
> {
  const query = useQuery({
    queryKey: ["variable-metadata"],
    queryFn: ({ signal }) => fetchVariableMetadata(signal),
  });

  if (query.isSuccess) return { status: "success", data: query.data };
  if (query.isError) return { status: "error", error: query.error };
  return { status: "loading" };
}
