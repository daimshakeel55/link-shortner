"use client";

import { useState } from "react";
import { DashboardHeader } from "@/components/dashboard/sidebar";
import { LinkTable } from "@/components/links/link-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAnalytics } from "@/hooks/use-links";
import type { AnalyticsPeriod } from "@/types";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-6">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value.toLocaleString()}</p>
    </div>
  );
}

export function AnalyticsContent() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("daily");
  const { data, isLoading } = useAnalytics(period);

  return (
    <>
      <DashboardHeader title="Analytics" description="Overview of your link performance">
        <div className="w-full md:w-auto">
          <Tabs value={period} onValueChange={(v) => setPeriod(v as AnalyticsPeriod)}>
            <TabsList variant="line" className="w-full min-w-max sm:w-auto">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </DashboardHeader>

      <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 md:p-8 xl:space-y-10 xl:p-10">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        ) : (
          <>
            <div data-sequence="" className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Stat label="Total clicks" value={data?.totalClicks ?? 0} />
              <Stat label="Unique visitors" value={data?.uniqueVisitors ?? 0} />
            </div>

            <div data-enter="third" className="rounded-xl border border-border/60 bg-card/50 p-6">
              <p className="mb-5 text-lg font-semibold">Top links</p>
              {data?.topLinks?.length > 0 ? (
                <LinkTable links={data.topLinks} ranked />
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No click data yet
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
