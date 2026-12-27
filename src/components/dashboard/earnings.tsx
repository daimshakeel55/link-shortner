"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type Row = { date: string; revenue: number; impressions: number };
type Report = {
  today: string; yearTotal: number; daily: Row[]; updated: string;
  breakdown: { name: string; rows: Row[] | null }[];
};
const money = (v: number) => v.toLocaleString("en-US", {style: "currency", currency: "USD"});
const sum = (rows: Row[]) => rows.reduce((n, r) => n + r.revenue, 0);
async function load<T>(suffix = ""): Promise<T> {
  const response = await fetch("/api/earnings" + suffix, { cache: "no-store" });
  if (!response.ok) throw new Error("Report unavailable");
  return response.json();
}

export function Earnings() {
  const [days, setDays] = useState(7);
  const query = useQuery({
    queryKey: ["private-earnings"], queryFn: () => load<Report>(),
    staleTime: 300000, refetchInterval: 300000, retry: 1, gcTime: 0,
  });
  const data = query.data;
  const history = useQuery({
    queryKey: ["private-earnings-history", data?.today.slice(0,4)],
    queryFn: () => load<{prior: number}>("?history=1"),
    enabled: !!data, staleTime: 86400000, retry: 1, gcTime: 0,
  });
  const box = "rounded-xl border border-border/60 bg-card/50 p-5";
  if (!data) return <section className={box}>
    <h2 className="font-semibold">Adsterra earnings</h2>
    {query.isError ? <div className="mt-3 flex items-center gap-3 text-sm">
      Earnings unavailable <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button>
    </div> : <Skeleton className="mt-4 h-20 w-full" />}
  </section>;

  const day = (offset: number) => new Date(Date.parse(data.today) - offset * 86400000).toISOString().slice(0,10);
  const since = (n: number) => data.daily.filter(r => r.date >= day(n - 1));
  const points = Array.from({length: days}, (_,i) => {
    const date = day(days - i - 1);
    return {date, value: sum(data.daily.filter(r => r.date === date))};
  });
  const peak = Math.max(0.001, ...points.map(p => p.value));
  const amount = sum(since(days));
  const impressions = since(days).reduce((n,r) => n + r.impressions, 0);
  const metrics = [
    ["Today", money(sum(since(1)))],
    ["Yesterday", money(sum(data.daily.filter(r => r.date === day(1))))],
    ["Last 7 days", money(sum(since(7)))],
    ["This month", money(sum(data.daily.filter(r => r.date.startsWith(data.today.slice(0,7)))))],
    ["All time", history.data ? money(history.data.prior + data.yearTotal) : history.isError ? "Unavailable" : "…"],
    [days + "-day CPM", impressions ? money(amount * 1000 / impressions) : "—"],
  ];
  return <section className={box} aria-label="Adsterra earnings">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 font-semibold">Adsterra earnings <LockKeyhole aria-label="Owner only" className="size-4 text-muted-foreground" /></h2>
      <span className="text-xs text-muted-foreground">sharkvault.net · USD · {query.isError ? "Refresh failed" : "Checked " + new Date(data.updated).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span>
    </div>
    <div className="my-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
      {metrics.map(([label,value]) => <div key={label}><div className="text-xs text-muted-foreground">{label}</div>
        <div className="mt-1 text-lg font-semibold tabular-nums">{value}</div></div>)}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
      <div className="text-sm"><strong className="text-primary">{money(amount)}</strong> · {impressions.toLocaleString()} impressions</div>
      <div className="flex gap-1">{[1,7,30].map(n =>
        <Button key={n} size="sm" variant={n === days ? "default" : "ghost"} aria-pressed={days === n} onClick={() => setDays(n)}>{n}D</Button>)}</div>
    </div>
    {days > 1 && <>
      <div className="mt-4 flex h-24 items-end gap-1.5 border-b border-border">
        {points.map(p => <div key={p.date} tabIndex={0}
          aria-label={p.date + " " + money(p.value)}
          className="group relative flex h-full min-w-0 flex-1 items-end justify-center">
          <div className="w-full max-w-12 rounded-t bg-gradient-to-t from-blue-700 to-blue-400 group-hover:brightness-125"
            style={{height: Math.max(1, p.value / peak * 100) + "%"}} />
          <span className="absolute top-0 z-10 hidden rounded bg-secondary px-2 py-1 text-xs group-hover:block group-focus:block">{p.date.slice(5)} {money(p.value)}</span>
        </div>)}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{day(days-1)}</span><span>{data.today}</span></div>
    </>}
    <div className="mt-4 space-y-2 text-sm">
      {data.breakdown.map(({name, rows},i) => <div key={i} className="flex justify-between gap-3">
        <span className="break-all text-muted-foreground">{name}</span>
        <span className="tabular-nums">{rows ? money(sum(rows.filter(r => r.date >= day(days-1)))) : "Unavailable"}</span>
      </div>)}
    </div>
  </section>;
}
