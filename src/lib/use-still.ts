import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const list = matchMedia(query);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/**
 * Whether the visitor asked for reduced motion. Unlike motion's useReducedMotion it says "no" while the server's HTML is
 * taken over, as the server did, and the real answer right after: a mismatch there leaves elements hidden.
 */
export const useStill = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
