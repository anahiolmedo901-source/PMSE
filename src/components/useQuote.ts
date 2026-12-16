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

export function useQuoteCount() {
  return useQuoteItems().reduce((sum, item) => sum + item.qty, 0);
}

export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent("pmse:toast", { detail: message }));
}
