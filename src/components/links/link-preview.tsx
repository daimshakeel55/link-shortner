"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./continue-shine.module.css";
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

const banners = {
  top: { key: "ab1c9c8339d06731f9de408d7c5f594c", width: 468, height: 60 },
  bottom: { key: "24bad21b4aef70d3dce21986be02ee00", width: 728, height: 90 },
};

function useBannerSlots() {
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const upper = top.current;
    const lower = bottom.current;
    if (!upper || !lower) return;

    function mount(slot: HTMLDivElement, placement: typeof banners.top, next?: () => void) {
      const host = window as Window & { atOptions?: Record<string, unknown> };
      host.atOptions = { ...placement, format: "iframe", params: {} };
      const script = document.createElement("script");
      script.setAttribute("data-cfasync", "false");
      script.src = "https://bicea.org/22/" + placement.key;
      script.async = true;
      if (next) script.onload = script.onerror = next;
      slot.appendChild(script);
      return script;
    }

    // Both scripts read window.atOptions. Let the existing banner read it first.
    const first = mount(lower, banners.bottom, () => {
      mount(upper, banners.top);
    });
    return () => {
      first.onload = first.onerror = null;
      upper.replaceChildren();
      lower.replaceChildren();
    };
  }, []);

  return { top, bottom };
}

const COUNTDOWN_SECONDS = 5;

export function LinkPreview({ destinationUrl }: LinkPreviewProps) {
  const slots = useBannerSlots();
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const canContinue = secondsLeft === 0 && !isRedirecting;

  const goToDestination = useCallback(() => {
    if (!canContinue) return;
    setIsRedirecting(true);
    window.location.assign(destinationUrl);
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

      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
        <div ref={slots.top} className="min-h-[60px] w-full max-w-[468px] overflow-x-auto [&_iframe]:min-w-[468px]" />
        <div className="w-full min-w-0 max-w-[544px] rounded-3xl border border-blue-400/20 bg-card/95 p-6 text-center shadow-[0_16px_70px_#01071666] sm:p-9">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Destination:</p>
          <h1 dir="ltr" className="select-all break-all text-lg font-semibold leading-relaxed text-blue-400 sm:text-xl">
            {destinationUrl}
          </h1>
          <Button
            size="lg"
            className={cn(
              "glow-btn btn-brand relative overflow-hidden mt-5 h-12 w-full text-base",
              !canContinue && "pointer-events-none opacity-50"
            )}
            disabled={!canContinue}
            onClick={goToDestination}
          >
            {canContinue && <span aria-hidden="true" className={styles.shine} />}
            {isRedirecting ? "Redirecting…" : canContinue ? "Continue to destination" : `Continue in ${secondsLeft}s`}
            <ArrowRight className="ml-2 size-4" />
          </Button>

        </div>
        <div ref={slots.bottom} className="mx-auto min-h-[90px] w-full max-w-[728px] overflow-x-auto [&_iframe]:min-w-[728px]" />
      </main>
    </div>
  );
}
