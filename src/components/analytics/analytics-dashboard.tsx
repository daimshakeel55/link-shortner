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
  const { data, refetch, isError } = useAnalytics(period);
  return (
    <section id="top-links" className="space-y-4 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Top Links</h2>
        <div role="group" aria-label="Reporting period" className="flex rounded-xl border border-border/60 bg-card/50 p-1">
          {ranges.map(([key, label]) => (
            <Button key={key} size="sm" aria-pressed={key === period}
              variant={period === key ? "default" : "ghost"} onClick={() => setPeriod(key)}>
              {label}
            </Button>
          ))}
        </div>
      </div>
      {isError && <div className="flex items-center gap-3 text-sm">Could not refresh analytics.
        <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>}
      {data ? (
        <div className="space-y-4" key={period}>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {period === "daily" ? "Last 24 hours" : period === "weekly" ? "Last 7 days" : "Last 30 days"}
            {" · "}<strong className="text-foreground">{data.totalClicks.toLocaleString()}</strong> views
            {" · "}<strong className="text-foreground">{data.uniqueVisitors.toLocaleString()}</strong> unique visitors
          </p>
          {data.topLinks.length ? <LinkTable links={data.topLinks} ranked /> :
            <p className="rounded-xl border border-border/60 p-6 text-sm text-muted-foreground">No views during this period.</p>}
        </div>
      ) : !isError && <Skeleton className="h-40 rounded-xl" />}
    </section>
  );
}
