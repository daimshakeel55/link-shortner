"use client";

import { ChartNoAxesCombined, DollarSign } from "lucide-react";

import { CountryViews } from "./country-views";
import { Audience } from "./audience";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAnalytics } from "@/hooks/use-links";

const viewLabels = {
  today: "Today’s views",
  week: "Views in the last 7 days",
  thisMonth: "This month’s views",
  lastMonth: "Last month’s views",
  threeMonths: "Views in the last 3 months",
};

const ranges = [
  ["today", "Today"], ["week", "Week"], ["thisMonth", "This month"],
  ["lastMonth", "Last month"], ["threeMonths", "3 months"],
] as const;

export function AnalyticsContent({ showEarnings = false }: { showEarnings?: boolean }) {
  const [period, setPeriod] = useState<(typeof ranges)[number][0]>("today");
  const { data, refetch, isError } = useAnalytics(period, undefined, true);
  return (
    <section id="top-links" className="space-y-5 scroll-mt-20">
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h2 className="text-lg font-semibold">Views</h2>
      <div className="flex w-fit max-w-full flex-wrap justify-center gap-0.5 rounded-3xl border border-border bg-card/60 p-1 sm:rounded-full"
        role="group" aria-label="Reporting period">
        {ranges.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={period === key} onClick={() => setPeriod(key)}
            className="cursor-pointer rounded-full px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary aria-pressed:bg-white/10 aria-pressed:text-foreground sm:px-5 sm:text-sm">
            {label}
          </button>
        ))}
      </div>

        <div data-dashboard-card="" className="flex-1 rounded-xl border border-border/60 bg-card/50 p-4 sm:p-6" aria-live="polite">
        <h3 className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="shrink-0 rounded-full bg-primary/10 p-2 text-primary"><ChartNoAxesCombined size={18} aria-hidden="true" /></span>
            {viewLabels[period]}</h3>
        <div className="mt-2 text-3xl font-semibold tabular-nums">
          {data ? data.totalClicks.toLocaleString() : isError ? "—" : <Skeleton className="h-9 w-24" />}
        </div>
        </div>
        </div>
        {showEarnings && <EarningsSummary />}
      </div>
      {isError && <div className="flex items-center gap-3 text-sm">Could not refresh views.
        <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>}
      <Audience period={period} />
      <CountryViews period={period} label={viewLabels[period]} />
    </section>
  );
}


function EarningsSummary() {
  const ranges = [["today", "Today"], ["week", "Week"]] as const;
  const [period, setPeriod] = useState<"today" | "week">("today");
  const [day, setDay] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function sync() {
      clearTimeout(timer);
      const now = Date.now();
      setDay(new Date(now).toISOString().slice(0, 10));
      timer = setTimeout(sync, 86400000 - now % 86400000 + 50);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const { data, isError } = useQuery({
    queryKey: ["private-earnings", "seven-days", day],
    enabled: !!day,
    queryFn: async () => {
      const response = await fetch("/api/earnings?days=7", { cache: "no-store" });
      if (!response.ok) throw new Error("Report unavailable");
      const { daily }: { daily: { date: string; revenue: number }[] } = await response.json();
      const row = daily.find(item => item.date === day);
      if (!row || daily.length !== 7) throw new Error("Report pending");
      return { today: row.revenue, week: daily.reduce((sum, item) => sum + item.revenue, 0) };
    },
    refetchInterval: 300000, staleTime: 60000, retry: 1, gcTime: 0,
  });
  return (
    <div className="flex flex-col gap-5 lg:w-1/4 lg:min-w-64">
      <h2 className="text-lg font-semibold text-left">Earnings</h2>
      <div className="flex self-start w-fit max-w-full flex-wrap justify-center gap-0.5 rounded-3xl border border-border bg-card/60 p-1 sm:rounded-full"
        role="group" aria-label="Adsterra earnings period">
        {ranges.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={period === key} onClick={() => setPeriod(key)}
            className="cursor-pointer rounded-full px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary aria-pressed:bg-white/10 aria-pressed:text-foreground sm:px-5 sm:text-sm">
            {label}
          </button>
        ))}
      </div>

      <div data-dashboard-card="" className="flex-1 rounded-xl border border-border/60 bg-card/50 p-4 text-left sm:p-6" aria-live="polite">
        <h3 className="flex items-center gap-3 text-sm text-white">
            <span className="shrink-0 rounded-full bg-primary/10 p-2 text-primary"><DollarSign size={18} aria-hidden="true" /></span>
            {period === "today" ? "Today’s earnings" : "Last 7 days’ earnings"}</h3>
        <div className="mt-2 text-2xl font-semibold tabular-nums text-white sm:text-3xl">
          {isError ? "—" : !data ? <Skeleton className="h-9 w-20" /> : "$" + data[period].toFixed(2)}
        </div>
      </div>
    </div>
  );
}
