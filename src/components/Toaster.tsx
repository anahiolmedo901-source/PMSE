"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

export function Toaster() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const onToast = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), 2200);
    };
    window.addEventListener("pmse:toast", onToast);
    return () => {
      window.removeEventListener("pmse:toast", onToast);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div role="status" aria-live="polite" className="fixed bottom-24 right-4 z-50 md:bottom-6 md:right-6">
      {message && (
        <div className="flex items-center gap-3 rounded border border-secondary bg-pure-black px-gutter-md py-gutter-sm text-on-carbony">
          <Icon name="check" className="size-5 text-secondary" />
          <span className="font-body text-body-md">{message}</span>
        </div>
      )}
    </div>
  );
}
