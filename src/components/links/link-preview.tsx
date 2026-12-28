"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Script from "next/script";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

interface LinkPreviewProps {
  destinationUrl: string;
  slug: string;
}

const COUNTDOWN_SECONDS = 5;

function burst(button: HTMLButtonElement) {
  const { left, top, width, height } = button.getBoundingClientRect();
  const colors = ["#60eaff", "#ff638e", "#ffd447", "#a78bfa", "#52f7b0", "#fff"];
  for (let i = 0; i < 52; i++) {
    const piece = document.createElement("i");
    piece.setAttribute("aria-hidden", "true");
    const side = i % 2 ? 1 : -1;
    const dx = side * (Math.random() * 230 - 80);
    const lift = 70 + Math.random() * 180;
    const spin = side * (360 + Math.random() * 540);
    Object.assign(piece.style, {
      position: "fixed", pointerEvents: "none", zIndex: "100",
      left: left + width * (0.5 + side * 0.25) + "px", top: top + height / 2 + "px",
      width: "7px", height: i % 4 ? "12px" : "7px",
      borderRadius: i % 4 ? "2px" : "50%", background: colors[i % colors.length],
    });
    document.body.appendChild(piece);
    const frames = Array.from({ length: 15 }, (_, j) => {
      const t = j / 14;
      return {
        transform: `translate(${dx*t}px, ${-3*lift*t + (3*lift+65)*t*t}px) rotate(${spin*t}deg) rotateY(${720*t}deg)`,
        opacity: Math.min(1, (1-t)*4),
      };
    });
    const animation = piece.animate(frames, { duration: 640 + Math.random()*240 });
    animation.onfinish = animation.oncancel = () => piece.remove();
  }
}

export function LinkPreview({ destinationUrl }: LinkPreviewProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const canContinue = secondsLeft === 0 && !isRedirecting;

  const pending = useRef<number | null>(null);
  useEffect(() => () => {
    if (pending.current !== null) window.clearTimeout(pending.current);
  }, []);

  const goToDestination = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    if (!canContinue || pending.current !== null) return;
    const button = event.currentTarget;
    // Let document-level click listeners finish before changing the button or DOM.
    pending.current = window.setTimeout(() => {
      const go = () => window.location.assign(destinationUrl);
      if (!button.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        go();
        return;
      }
      pending.current = window.setTimeout(go, 350);
      setIsRedirecting(true);
      burst(button);
    }, 0);
  }, [destinationUrl, canContinue]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);


  return (
    <div className="mesh-bg flex min-h-dvh flex-col">
      <Script
        src="https://afders.org/1/cd3ffe0bd3e021b13c29efaf91048401"
        strategy="afterInteractive"
        data-cfasync="false"
      />
      <Script
        data-cfasync="false"
        src="https://bicea.org/14/327c4b99b81b6500e38fb43566e17537"
        strategy="afterInteractive"
      />
      <PointerGlow />
      <header className="border-b border-border/50 px-6 py-5">
        <div className="relative w-fit">
          <Logo />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16">
        <div className="w-full min-w-0 rounded-3xl border border-blue-400/20 bg-card/95 p-6 text-center shadow-[0_16px_70px_#01071666] sm:p-9">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Destination:</p>
          <h1 dir="ltr" className="select-all break-all text-lg font-semibold leading-relaxed text-blue-400 sm:text-xl">
            {destinationUrl}
          </h1>
          <Button
            size="lg"
            className={cn(
              "glow-btn btn-brand mt-5 h-12 w-full text-base",
              !canContinue && "pointer-events-none opacity-50"
            )}
            disabled={!canContinue}
            onClick={goToDestination}
          >
            {isRedirecting ? "Redirecting…" : canContinue ? "Continue to destination" : `Continue in ${secondsLeft}s`}
            <ArrowRight className="ml-2 size-4" />
          </Button>

        </div>
      </main>
    </div>
  );
}
