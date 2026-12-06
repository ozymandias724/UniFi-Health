export async function fetchJson<T>(
  url: string | URL,
  label: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`${label}: ${response.status}`);
  }

  return (await response.json()) as T;
}

// Published annual datasets must be arrays. Record-level validation happens
// during the data build, not on every browser request.
export async function fetchJsonArray<T>(
  url: string | URL,
  label: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const data = await fetchJson<unknown>(url, label, signal);

  if (!Array.isArray(data)) {
    throw new Error(`${label}: expected a JSON array`);
  }

  return data as T[];
}
