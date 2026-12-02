"use client";

import { useSyncExternalStore } from "react";

// today's month name, worked out in the browser: with cacheComponents on, a
// server component can't read the clock, and route segment "dynamic" isn't allowed
const noop = () => () => {};
const month = () => new Date().toLocaleString("en-US", { month: "long", timeZone: "UTC" });

export function CurrentMonth() {
  return <>{useSyncExternalStore(noop, month, () => "This month")}</>;
}
