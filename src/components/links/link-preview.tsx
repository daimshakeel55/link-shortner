"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./continue-shine.module.css";
import Script from "next/script";
import { PointerGlow } from "@/components/shared/pointer-glow";
import { ArrowRight, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

interface LinkPreviewProps {
  destinationUrl: string;
  slug: string;
  eventId?: string;
}

const COUNTDOWN_SECONDS = 5;

export function LinkPreview({ destinationUrl, eventId }: LinkPreviewProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [hidden, setHidden] = useState<boolean | null>(null);
  const [popFailed, setPopFailed] = useState(false);
  const [socialFailed, setSocialFailed] = useState(false);
  const unavailable = popFailed && socialFailed;
  const allowed = hidden === false && !unavailable;

  useEffect(() => {
    // Compare a common cosmetic filter target with an identical neutral control.
    const control = document.createElement("div");
    control.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;pointer-events:none";
    control.setAttribute("aria-hidden", "true");
    const probe = control.cloneNode() as HTMLDivElement;
    probe.className = "adsbox ad-banner ad-placement pub_300x250";
    document.body.append(control, probe);
    const check = () => {
      const style = getComputedStyle(probe);
      setHidden(control.offsetWidth > 0 && (!probe.offsetWidth || !probe.offsetHeight ||
        style.visibility === "hidden" || style.opacity === "0"));
    };
    const first = window.setTimeout(check, 350);
    const delayed = window.setTimeout(check, 2000);
    window.addEventListener("focus", check);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(delayed);
      window.removeEventListener("focus", check);
      control.remove();
      probe.remove();
    };
  }, []);

  const canContinue = allowed && secondsLeft === 0 && !isRedirecting;

  const goToDestination = useCallback(() => {
    if (!canContinue) return;
    setIsRedirecting(true);
    if (eventId) {
      try {
        if (!navigator.sendBeacon?.("/api/continue", eventId)) {
          void fetch("/api/continue", { method: "POST", body: eventId, keepalive: true }).catch(() => {});
        }
      } catch { /* Analytics must never delay navigation. */ }
    }
    window.location.assign(destinationUrl);
  }, [destinationUrl, canContinue, eventId]);

  useEffect(() => {
    if (!allowed || secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft, allowed]);


  return (
    <div className="mesh-bg flex min-h-dvh flex-col">
      <Script
        onError={() => setPopFailed(true)}
        src="https://afders.org/1/cd3ffe0bd3e021b13c29efaf91048401"
        strategy="afterInteractive"
        data-cfasync="false"
      />
      <Script
        onError={() => setSocialFailed(true)}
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
        <div className="w-full min-w-0 max-w-[544px] rounded-3xl border border-blue-400/20 bg-card/95 p-6 text-center shadow-[0_16px_70px_#01071666] sm:p-9">
          {hidden || unavailable ? (
            <div role="alert" className="flex flex-col items-center gap-4">
              <span aria-hidden="true" className="grid size-24 place-items-center bg-orange-300 [clip-path:polygon(30%_0,70%_0,100%_30%,100%_70%,70%_100%,30%_100%,0_70%,0_30%)]">
                <span className="grid size-[90px] place-items-center bg-orange-500 [clip-path:inherit]">
                  <Hand size={54} fill="white" className="text-white" />
                </span>
              </span>
              <h1 className="text-xl font-extrabold">{hidden ? "Ad Blocker Detected!!!" : "Ads couldn’t load"}</h1>
              {hidden ? (
                <div className="max-w-[290px] text-base font-bold leading-relaxed text-white">
                  <p>It looks like you are using an ad blocker. Ads help keep SharkVault and our free resources available. Please whitelist our site or disable your ad blocker.</p>
                  <ol className="list-none">
                    <li>Open your ad blocker extension.</li>
                    <li>Pause or whitelist SharkVault.</li>
                    <li>Reload the page.</li>
                  </ol>
                  <p>Thank you for supporting SharkVault!</p>
                </div>
              ) : (
                <p className="max-w-sm leading-relaxed text-muted-foreground">
                  Check your connection. If you use an ad blocker, allow ads for sharkvault.net, then reload to continue.
                </p>
              )}
              <Button size="lg" className="mt-6 h-14 rounded-full bg-sky-400 px-10 text-base font-bold text-slate-950 shadow-[0_0_24px_#38bdf880] hover:bg-sky-300" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            </div>
          ) : hidden === null ? (
            <p role="status">Checking access…</p>
          ) : (
            <>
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
            </>
          )}
        </div>
      </main>
    </div>
  );
}
