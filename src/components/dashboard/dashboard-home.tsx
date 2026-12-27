"use client";

import styles from "./dashboard-motion.module.css";
import { Suspense, use } from "react";
import type { DashboardStats } from "@/hooks/use-links";
import { AnalyticsContent } from "@/components/analytics/analytics-dashboard";
import { ShortenWidget } from "@/components/links/shorten-widget";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats } from "@/hooks/use-links";

interface DashboardHomeProps {
  userName?: string;
  initialStats: Promise<DashboardStats | null>;
}

export function DashboardHome({ userName, initialStats }: DashboardHomeProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 md:p-8 xl:space-y-10 xl:p-10">
      <div data-enter="">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {userName ? (
            <>
              Hey,{" "}
              <span className="text-gradient-vibrant">
                {userName.split(" ")[0]}
              </span>
            </>
          ) : (
            "Dashboard"
          )}
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Shorten links and track clicks
        </p>
      </div>

      <ShortenWidget />

      <Suspense fallback={<StatCards />}>
        <LiveStats initialStats={initialStats} />
      </Suspense>

      <AnalyticsContent />
    </div>
  );
}

function LiveStats({ initialStats }: Pick<DashboardHomeProps, "initialStats">) {
  const initial = use(initialStats);
  const { data, isError } = useDashboardStats(initial ?? undefined);
  return <StatCards stats={data} isError={isError} />;
}

function StatCards({ stats, isError }: { stats?: DashboardStats; isError?: boolean }) {
  const pending = isError ? "—" : <Skeleton className="inline-block h-7 w-16 align-middle" />;
  return (
      <div className={`${styles.stats} grid grid-cols-1 gap-5 sm:grid-cols-3`}>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-6">
          <p className="text-sm text-muted-foreground">Links</p>
          <p className="mt-2 text-3xl font-semibold">{stats?.totalLinks ?? pending}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-6">
          <p className="text-sm text-muted-foreground">All-time views</p>
          <p className="mt-2 text-3xl font-semibold">
            {stats?.totalViews.toLocaleString() ?? pending}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-6">
          <p className="text-sm text-muted-foreground">All-time visitors</p>
          <p className="mt-2 text-3xl font-semibold">
            {stats?.uniqueVisitors.toLocaleString() ?? pending}
          </p>
        </div>
      </div>
  );
}
