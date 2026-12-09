import { useSyncExternalStore } from "react";

const compactQuery = "(width < 40rem)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(compactQuery).matches;
}

export function useCompactDialog() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
