"use client";

import styles from "./dashboard-motion.module.css";
import { Suspense, use } from "react";
import type { DashboardStats } from "@/hooks/use-links";
import { Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CopyButton } from "@/components/shared/copy-button";
import { ShortenWidget } from "@/components/links/shorten-widget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats, useDeleteLink, useLinks } from "@/hooks/use-links";
import { getShortUrl } from "@/lib/slug";

interface DashboardHomeProps {
  userName?: string;
  initialStats: Promise<DashboardStats | null>;
}

export function DashboardHome({ userName, initialStats }: DashboardHomeProps) {
  const { data, isLoading, refetch } = useLinks({ page: 1 }, { refetchInterval: 10_000 });
  const deleteLink = useDeleteLink();

  const links = data?.data ?? [];

  async function handleDelete(id: string) {
    try {
      await deleteLink.mutateAsync(id);
      toast.success("Link deleted");
      refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6 md:p-8">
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

      <div>
        <h2 data-enter="third" className="mb-4 text-base font-medium">Your links</h2>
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
          <div className={`${styles.rows} divide-y divide-border/60 rounded-xl border border-border/60`}>
            {links.map((link) => (
              <div
                key={link.id}
                className="flex flex-col gap-3 px-4 py-4 first:rounded-t-xl last:rounded-b-xl sm:flex-row sm:items-center sm:gap-4 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="max-w-full truncate text-sm font-medium sm:text-base">
                      {link.shortUrl ?? getShortUrl(link.slug)}
                    </p>
                    <CopyButton
                      value={link.shortUrl ?? getShortUrl(link.slug)}
                    />
                    {!link.is_active && (
                      <Badge variant="secondary">Off</Badge>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {link.original_url}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-base font-semibold">{link.click_count}</p>
                    <p className="text-sm text-muted-foreground">views</p>
                  </div>
                  <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(link.id)}
                  aria-label="Delete link"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
                </div>
              </div>
            ))}
          </div>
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
      <div className={`${styles.stats} grid grid-cols-1 gap-4 sm:grid-cols-3`}>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-5">
          <p className="text-sm text-muted-foreground">Links</p>
          <p className="mt-2 text-3xl font-semibold">{stats?.totalLinks ?? pending}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-5">
          <p className="text-sm text-muted-foreground">Views</p>
          <p className="mt-2 text-3xl font-semibold">
            {stats?.totalViews.toLocaleString() ?? pending}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/50 px-6 py-5">
          <p className="text-sm text-muted-foreground">Visitors</p>
          <p className="mt-2 text-3xl font-semibold">
            {stats?.uniqueVisitors.toLocaleString() ?? pending}
          </p>
        </div>
      </div>
  );
}
