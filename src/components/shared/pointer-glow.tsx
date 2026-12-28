"use client";

import { useEffect, useRef } from "react";

export function PointerGlow({ cardsOnly = false }: { cardsOnly?: boolean }) {
  const glow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const layer = glow.current;
    let active: HTMLElement | null = null;
    let frame = 0;
    let x = 0, y = 0;
    let target: EventTarget | null = null;
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      target = null;
      active?.removeAttribute("data-lit");
      active = null;
      if (layer) layer.style.opacity = "0";
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType === "touch") return clear();
      x = event.clientX;
      y = event.clientY;
      target = event.target;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (layer) {
          layer.style.transform = `translate3d(${x}px,${y}px,0)`;
          if (layer.style.opacity !== "1") layer.style.opacity = "1";
          return;
        }
        const card = target instanceof Element
          ? target.closest<HTMLElement>('[data-dashboard-card], [data-slot="card"], .glow-card')
          : null;
        if (active !== card) active?.removeAttribute("data-lit");
        active = card;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", x - rect.left + "px");
        card.style.setProperty("--spot-y", y - rect.top + "px");
        if (!card.hasAttribute("data-lit")) card.setAttribute("data-lit", "");
      });
    }
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("blur", clear);
    media.addEventListener("change", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", clear);
      window.removeEventListener("blur", clear);
      media.removeEventListener("change", clear);
    };
  }, [cardsOnly]);

  if (cardsOnly) return null;
  return <div ref={glow} aria-hidden="true"
    className="pointer-events-none fixed left-0 top-0 z-40 -ml-[340px] -mt-[340px] size-[680px] opacity-0 transition-opacity duration-300"
    style={{ background: "radial-gradient(circle, rgba(59,130,246,.17), rgba(37,99,235,.07) 45%, transparent 70%)" }} />;
}
