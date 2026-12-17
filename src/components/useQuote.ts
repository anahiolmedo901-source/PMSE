"use client";

import { useSyncExternalStore } from "react";
import { quoteStore } from "@/lib/quote-store";

export function useQuoteItems() {
  return useSyncExternalStore(
    quoteStore.subscribe,
    quoteStore.getSnapshot,
    quoteStore.getServerSnapshot,
  );
}
