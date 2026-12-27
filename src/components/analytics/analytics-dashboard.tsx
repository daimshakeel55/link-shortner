"use client";

import { useState } from "react";
import { LinkTable } from "@/components/links/link-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAnalytics } from "@/hooks/use-links";

const ranges = [
  ["today", "Today"], ["week", "Week"], ["thisMonth", "This month"],
  ["lastMonth", "Last month"], ["threeMonths", "3 months"],
] as const;

export function AnalyticsContent() {
  const [period, setPeriod] = useState<(typeof ranges)[number][0]>("today");
  const { data, refetch, isError } = useAnalytics(period, undefined, true);
  return (
    <section id="top-links" className="space-y-5 scroll-mt-20">
      <div className="flex w-fit max-w-full flex-wrap justify-center gap-0.5 rounded-3xl border border-border bg-card/60 p-1 sm:rounded-full"
        role="group" aria-label="Reporting period">
        {ranges.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={period === key} onClick={() => setPeriod(key)}
            className="cursor-pointer rounded-full px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary aria-pressed:bg-white/10 aria-pressed:text-foreground sm:px-5 sm:text-sm">
            {label}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border/60 bg-card/50 p-6" aria-live="polite">
        <h2 className="text-sm text-muted-foreground">Views across all links</h2>
        <div className="mt-2 text-3xl font-semibold tabular-nums">
          {data ? data.totalClicks.toLocaleString() : isError ? "—" : <Skeleton className="h-9 w-24" />}
        </div>
      </div>
      <h2 className="pt-4 text-lg font-semibold">Top Performing Links</h2>
      {isError && <div className="flex items-center gap-3 text-sm">Could not refresh views.
        <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>}
      {data ? (data.topLinks.length ? <LinkTable links={data.topLinks} ranked /> :
        <p className="rounded-xl border border-border/60 p-6 text-sm text-muted-foreground">No views during this period.</p>
      ) : !isError && <Skeleton className="h-40 rounded-xl" />}
    </section>
  );
}
