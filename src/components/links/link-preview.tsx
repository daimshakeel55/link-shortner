"use client";

import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { WinterHat } from "@/components/shared/winter-hat";
import { WinterSnow } from "@/components/dashboard/winter-snow";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

interface LinkPreviewProps {
  destinationUrl: string;
  slug: string;
}

function displayDestination(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

const COUNTDOWN_SECONDS = 5;

export function LinkPreview({ destinationUrl }: LinkPreviewProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const canContinue = secondsLeft === 0 && !isRedirecting;
  const displayUrl = displayDestination(destinationUrl);

  const goToDestination = useCallback(() => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    window.location.assign(destinationUrl);
  }, [destinationUrl, isRedirecting]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const statusText = isRedirecting ? "Redirecting…" : canContinue
    ? "Ready to continue"
    : `Continue in ${secondsLeft} second${secondsLeft === 1 ? "" : "s"}`;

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
      <WinterSnow />
      <PointerGlow />
      <header className="border-b border-border/50 px-6 py-5">
        <div className="relative w-fit">
          <Logo />
          <WinterHat />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16">
        <div className="w-full min-w-0 rounded-3xl border border-blue-400/20 bg-card/95 p-6 text-center shadow-[0_16px_70px_#01071666] sm:p-9">
          <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-blue-500/15 text-blue-400 ring-1 ring-blue-400/25">
            <ExternalLink aria-hidden="true" size={22} />
          </div>
          <p className="text-sm text-muted-foreground">Your destination</p>
          <h1 dir="ltr" className="mt-1 break-all text-2xl font-semibold tracking-tight sm:text-3xl">{displayUrl}</h1>
          <details className="mt-3 text-sm">
            <summary className="mx-auto w-fit cursor-pointer text-blue-400 hover:text-blue-300">Full URL</summary>
            <p dir="ltr" className="mt-3 max-h-32 select-all overflow-y-auto rounded-xl bg-background/70 p-3 text-left break-all text-muted-foreground">{destinationUrl}</p>
          </details>
          <div aria-hidden="true" className="mt-7 h-1 overflow-hidden rounded-full bg-blue-400/15">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-300 motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: ((COUNTDOWN_SECONDS - secondsLeft) / COUNTDOWN_SECONDS) * 100 + "%" }} />
          </div>
          <p role="status" className="mt-3 text-sm tabular-nums text-muted-foreground">{statusText}</p>
          <Button
            size="lg"
            className={cn(
              "glow-btn btn-brand mt-5 h-12 w-full text-base",
              !canContinue && "pointer-events-none opacity-50"
            )}
            disabled={!canContinue}
            onClick={goToDestination}
          >
            Continue to destination
            <ArrowRight className="ml-2 size-4" />
          </Button>

        </div>
      </main>
    </div>
  );
}
