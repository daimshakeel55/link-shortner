"use client";

import styles from "./dashboard-motion.module.css";
import { Suspense, use } from "react";
import type { DashboardStats } from "@/hooks/use-links";
import { Link2 } from "lucide-react";
import { AnalyticsContent } from "@/components/analytics/analytics-dashboard";
import { LinkTable } from "@/components/links/link-table";
import { ShortenWidget } from "@/components/links/shorten-widget";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats, useLinks } from "@/hooks/use-links";

interface DashboardHomeProps {
  userName?: string;
  initialStats: Promise<DashboardStats | null>;
}

export function DashboardHome({ userName, initialStats }: DashboardHomeProps) {
  const { data, isLoading } = useLinks({ page: 1 }, { refetchInterval: 10_000 });


  const links = data?.data ?? [];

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

      <div>
        <h2 data-enter="third" className="mb-5 text-lg font-semibold">Recent links</h2>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : links.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/60 py-12 text-center">
            <Link2 className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-base text-muted-foreground">
              No links yet — paste a URL above
            </p>
          </div>
        ) : (
          <LinkTable links={links} />
        )}
      </div>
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
