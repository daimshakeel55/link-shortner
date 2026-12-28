"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

const topBannerHtml = `<!doctype html>
<html><body style="margin:0;overflow:hidden">
<script>
  window.atOptions = {
    key: 'ab1c9c8339d06731f9de408d7c5f594c',
    format: 'iframe', height: 60, width: 468, params: {}
  };
</script>
<script data-cfasync="false" src="https://bicea.org/22/ab1c9c8339d06731f9de408d7c5f594c"></script>
</body></html>`;

function TopBanner() {
  return (
    <div className="w-full max-w-[468px] overflow-x-auto">
      <iframe
        title="Advertisement"
        width={468}
        height={60}
        className="block min-w-[468px] border-0"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        srcDoc={topBannerHtml}
      />
    </div>
  );
}

function BannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    (window as unknown as { atOptions: Record<string, unknown> }).atOptions = {
      key: "24bad21b4aef70d3dce21986be02ee00",
      format: "iframe",
      height: 90,
      width: 728,
      params: {},
    };

    const script = document.createElement("script");
    script.src = "https://bicea.org/22/24bad21b4aef70d3dce21986be02ee00";
    script.async = true;
    container.appendChild(script);

    return () => {
      script.remove();
      container.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="mx-auto min-h-[90px] w-full max-w-[728px] overflow-x-auto [&_iframe]:min-w-[728px]"
    />
  );
}

const COUNTDOWN_SECONDS = 5;

export function LinkPreview({ destinationUrl }: LinkPreviewProps) {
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
        <TopBanner />
        <div className="w-full min-w-0 max-w-[544px] rounded-3xl border border-blue-400/20 bg-card/95 p-6 text-center shadow-[0_16px_70px_#01071666] sm:p-9">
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
        <BannerAd />
      </main>
    </div>
  );
}
