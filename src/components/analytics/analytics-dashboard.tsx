"use client";

import { useState } from "react";
import { LinkTable } from "@/components/links/link-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAnalytics } from "@/hooks/use-links";
import type { AnalyticsPeriod } from "@/types";

const ranges = [["daily", "1 Day"], ["weekly", "1 Week"], ["monthly", "1 Month"]] as const;

export function AnalyticsContent() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("daily");
  const reports = {
    daily: useAnalytics("daily", undefined, true),
    weekly: useAnalytics("weekly", undefined, true),
    monthly: useAnalytics("monthly", undefined, true),
  };
  const { data, refetch, isError } = reports[period];
  return (
    <section id="top-links" className="space-y-5 scroll-mt-20">
      <h2 className="text-lg font-semibold">Views across all links</h2>
      <div role="group" aria-label="Reporting period" className="grid grid-cols-3 gap-2 sm:gap-5">
        {ranges.map(([key, label]) => {
          const report = reports[key];
          return (
            <button key={key} type="button" aria-pressed={key === period}
              onClick={() => setPeriod(key)}
              className="cursor-pointer rounded-xl border border-border/60 bg-card/50 p-3 text-left transition-colors hover:border-primary/60 aria-pressed:border-primary aria-pressed:bg-primary/10 sm:p-6">
              <span className="block text-sm text-muted-foreground">{label}</span>
              <span className="mt-2 block text-lg font-semibold tabular-nums sm:text-3xl">
                {report.data?.totalClicks.toLocaleString() ?? (report.isError ? "—" : "…")}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
        <h2 className="text-lg font-semibold">Top Performing Links</h2>
        <span className="text-sm text-muted-foreground">
          {period === "daily" ? "Last 24 hours" : period === "weekly" ? "Last 7 days" : "Last 30 days"}
        </span>
      </div>
      {isError && <div className="flex items-center gap-3 text-sm">Could not refresh views.
        <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>}
      {data ? (data.topLinks.length ? <LinkTable links={data.topLinks} ranked /> :
        <p className="rounded-xl border border-border/60 p-6 text-sm text-muted-foreground">No views during this period.</p>
      ) : !isError && <Skeleton className="h-40 rounded-xl" />}
    </section>
  );
}
