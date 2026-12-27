"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type Row = { date: string; impressions: number; clicks: number; revenue: number; cpm: number };

const reportDate = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

function cells(row: Row) {
  const ctr = row.impressions ? row.clicks * 100 / row.impressions : 0;
  return <>
    <th scope="row" className="px-4 lg:px-6 text-base py-5 lg:py-7 text-left font-semibold">{row.date === "Total" ? "Total" : reportDate.format(new Date(row.date + "T00:00:00Z"))}</th>
    <td className="px-4 lg:px-6 text-base">{row.impressions.toLocaleString("en-US")}</td>
    <td className="px-4 lg:px-6 text-base">{row.clicks.toLocaleString("en-US")}</td>
    <td className="px-4 lg:px-6 text-base">{ctr ? ctr.toFixed(3) : "0"}%</td>
    <td className="px-4 lg:px-6 text-base">${row.cpm.toFixed(3)}</td>
    <td className="px-4 lg:px-6 text-base font-semibold text-blue-400">${row.revenue.toFixed(2)}</td>
  </>;
}

export function Earnings() {
  const { data, isError, refetch } = useQuery({
    queryKey: ["private-earnings", "daily"],
    queryFn: async (): Promise<Row[]> => {
      const response = await fetch("/api/earnings", {cache: "no-store"});
      if (!response.ok) throw new Error("Report unavailable");
      return (await response.json()).daily;
    },
    staleTime: 300000, refetchInterval: 300000, retry: 1, gcTime: 0,
  });
  const total = {date: "Total", impressions: 0, clicks: 0, revenue: 0, cpm: 0};
  for (const row of data ?? []) {
    total.impressions += row.impressions;
    total.clicks += row.clicks;
    total.revenue += row.revenue;
  }
  if (total.impressions) total.cpm = total.revenue * 1000 / total.impressions;

  return <section className="min-w-0">
    <h2 data-enter="" className="mb-7 text-lg font-semibold">Daily earnings</h2>
    {isError && <div className="mb-3 flex items-center gap-3 text-sm text-muted-foreground">
      {data ? "Refresh failed" : "Earnings unavailable"}
      <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
    </div>}
    {!data ? (!isError && <Skeleton className="h-[540px] w-full rounded-xl" />) :
      <div data-dashboard-card="" className="overflow-x-auto overflow-y-hidden rounded-xl border border-border/60 bg-card/50">
        <table aria-label="Daily earnings for the last five days" className="w-full whitespace-nowrap text-right text-base tabular-nums">
          <thead className="bg-secondary/50 text-muted-foreground">
            <tr>{["Date","Impressions","Clicks","CTR","CPM","Revenue"].map(label =>
              <th key={label} scope="col" className="px-4 lg:px-6 py-5 text-sm font-medium first:w-[22%] first:text-left">{label}</th>)}</tr>
          </thead>
          <tbody>{data.map(row => <tr className="border-t border-border/60 hover:bg-secondary/30" key={row.date}>{cells(row)}</tr>)}</tbody>
          <tfoot className="border-t border-border bg-secondary/40 font-semibold"><tr>{cells(total)}</tr></tfoot>
        </table>
      </div>}
  </section>;
}
