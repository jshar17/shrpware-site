"use client";

import { useSyncExternalStore } from "react";

// One shared clock for the whole page. Components ask for the granularity they
// need, so most of the page re-renders once a minute while the board ticks
// every second.

let current = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribeClock(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    current = Date.now();
    timer = setInterval(() => {
      current = Date.now();
      listeners.forEach((notify) => notify());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Current time rounded down to `granularityMs`. 0 during server rendering. */
export function useNow(granularityMs = 1000): number {
  return useSyncExternalStore(
    subscribeClock,
    () => {
      if (current === 0) current = Date.now();
      return Math.floor(current / granularityMs) * granularityMs;
    },
    () => 0,
  );
}

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeMotion(listener: () => void) {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
}
