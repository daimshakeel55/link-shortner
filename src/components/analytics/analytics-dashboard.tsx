"use client";

import { ChartNoAxesCombined, DollarSign, MousePointerClick, Percent, Users, CalendarDays } from "lucide-react";

import { CountryViews } from "./country-views";
import { Audience } from "./audience";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";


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
  const { data, refetch, isError } = useQuery<{
    totalClicks:number;
    devices:{name:string;count:number}[];
    browsers:{name:string;count:number}[];
    countries:{code:string;views:number}[];
  }>({
    queryKey:["analytics","snapshot",period],
    queryFn:async ({signal}) => {
      const response = await fetch("/api/analytics?snapshot=1&period="+period, {signal,cache:"no-store"});
      if (!response.ok) throw new Error("Report unavailable");
      return response.json();
    },
    staleTime:10000,refetchInterval:30000,retry:1,
  });
  return (
    <section id="top-links" className="space-y-5 scroll-mt-20">
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h2 className="text-lg font-semibold">Views <span className="text-xs font-normal text-muted-foreground">PKT</span></h2>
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
      {showEarnings && <Performance />}
      <Audience report={data} isError={isError} refetch={refetch} />
      <CountryViews data={data?.countries} isError={isError} refetch={refetch} label={viewLabels[period]} />
    </section>
  );
}


function EarningsSummary() {
  const ranges = [["today", "Today"], ["week", "Week"]] as const;
  const [period, setPeriod] = useState<"today" | "week">("today");
  const { data, isError } = useRevenue();
  return (
    <div className="flex flex-col gap-5 lg:w-1/4 lg:min-w-64">
      <h2 className="text-lg font-semibold text-left">Earnings <span className="text-xs font-normal text-muted-foreground">UTC</span></h2>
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

function useRevenue() {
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

  const report = useQuery({
    queryKey: ["private-earnings", "seven-days", day],
    enabled: !!day,
    queryFn: async () => {
      const response = await fetch("/api/earnings?days=7", { cache: "no-store" });
      if (!response.ok) throw new Error("Report unavailable");
      const { daily }: { daily: { date: string; revenue: number }[] } = await response.json();
      const row = daily.find(item => item.date === day);
      if (!row || daily.length !== 7) throw new Error("Report pending");
      const yesterday = daily.find(item => item.date === new Date(Date.parse(day) - 86400000).toISOString().slice(0,10));
      if (!yesterday) throw new Error("Missing previous day");
      return { today: row.revenue, yesterday: yesterday.revenue, week: daily.reduce((sum, item) => sum + item.revenue, 0) };
    },
    refetchInterval: 300000, staleTime: 60000, retry: 1, gcTime: 0,
  });
  return { ...report, day };
}

type Funnel = {day:string; visitors:number; tracked:number; converted:number; presses:number};

function Performance() {
  const {data: revenue, day, isError: moneyError} = useRevenue();
  const {data, isError} = useQuery<Funnel>({
    queryKey: ["analytics","funnel",day],
    enabled: !!day,
    queryFn: async ({signal}) => {
      const res = await fetch("/api/analytics/funnel", {signal, cache:"no-store"});
      if (!res.ok) throw new Error("Report unavailable");
      return res.json();
    },
    retry: 1, refetchInterval: 30000, staleTime: 10000,
  });
  const stats = data?.day === day ? data : undefined;
  const money = (n:number) => "$" + n.toFixed(2);
  const rate = stats?.tracked ? (100 * stats.converted / stats.tracked).toFixed(1) + "%" : "—";
  const rpm = revenue && stats?.visitors ? money(1000 * revenue.today / stats.visitors) : "—";
  const cards = [
    {icon: MousePointerClick, label:"Continue clicks", value:stats?.presses.toLocaleString() ?? "—", detail:"One per tracked page view"},
    {icon: Percent, label:"Conversion rate", value:rate, detail:stats ? stats.converted.toLocaleString()+" of "+stats.tracked.toLocaleString()+" tracked visitors" : "Visitors who clicked Continue"},
    {icon: Users, label:"Revenue per 1,000 visitors", value:rpm, detail: stats ? stats.visitors.toLocaleString()+" unique visitors today" : "Estimated from today’s revenue"},
    {icon: CalendarDays, label:"Yesterday’s earnings", value:revenue ? money(revenue.yesterday) : "—", detail:revenue ? "Today so far · "+money(revenue.today) : "Previous UTC day"},
  ];
  return (
    <section className="space-y-5 pt-5" aria-labelledby="performance-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="performance-title" className="text-lg font-semibold">Performance</h2>
        <span className="text-xs text-muted-foreground">Today · UTC</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({icon:Icon,label,value,detail}) => (
          <div key={label} data-dashboard-card="" className="flex flex-col rounded-xl border border-border/60 bg-card/50 p-5">
            <h3 className="mb-3 flex flex-1 items-center gap-3 text-sm text-muted-foreground">
              <span className="rounded-full bg-primary/10 p-2 text-primary"><Icon size={18} aria-hidden="true"/></span>{label}
            </h3>
            <div className="text-2xl font-semibold tabular-nums text-white">{value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
          </div>
        ))}
      </div>
      {(moneyError || isError) && <p role="status" className="text-sm text-muted-foreground">Some metrics couldn’t refresh. Retrying automatically.</p>}
    </section>
  );
}
