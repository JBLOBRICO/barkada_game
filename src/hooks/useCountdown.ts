"use client";

import { useEffect, useState } from "react";

export function useCountdown(
  endsAt: number | null,
  serverOffsetMs: number
): number {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!endsAt) return;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (!endsAt) return 0;
  return Math.max(0, Math.ceil((endsAt - (nowMs + serverOffsetMs)) / 1000));
}
