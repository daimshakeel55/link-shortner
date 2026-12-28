"use client";

import { useEffect, useState } from "react";

export function WinterHat({ compact = false }: { compact?: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = new Date();
      const month = now.getMonth();
      setVisible(month === 11 || month < 2);
      const midnight = new Date(now.getFullYear(), month, now.getDate() + 1);
      timer = window.setTimeout(sync, midnight.getTime() - now.getTime() + 100);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!visible) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 40 36"
      className={compact ? "pointer-events-none absolute -top-2 -left-1 z-10 h-5 w-6 -rotate-[16deg]" : "pointer-events-none absolute -top-5 left-1 h-8 w-9 -rotate-[16deg]"}>
      <path fill="#dc303b" d="M3 26C7 13 16 3 25 4c6 0 9 6 10 14l-5 1-6-7c-3 3-1 9 1 14Z" />
      <path fill="#a9192d" d="M25 4q8 2 10 14l-5 1-6-7-3 4q0-8 4-12" />
      <rect x="1" y="23" width="27" height="9" rx="4.5" fill="#f8fafc" />
      <circle cx="34" cy="19" r="5" fill="#f8fafc" />
    </svg>
  );
}
