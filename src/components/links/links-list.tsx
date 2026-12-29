"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  Link2,
  Plus,
  Search,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/sidebar";
import { LinkButton } from "@/components/shared/link-button";
import { LinkTable } from "@/components/links/link-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { useLinks } from "@/hooks/use-links";

function LinkSummary() {
  const { data, isError, refetch } = useQuery<{active:number; total:number; views:number}>({
    queryKey: ["links", "summary"],
    queryFn: async ({signal}) => {
      const response = await fetch("/api/dashboard/stats?summary=links", {signal, cache:"no-store"});
      if (!response.ok) throw new Error("Link summary unavailable");
      return response.json();
    },
    staleTime: 15000,
    refetchInterval: 30000,
    retry: 1,
  });
  return (
    <section aria-label="Link totals" className="grid grid-cols-2 gap-3 sm:gap-4">
      {[
        { Icon: Link2, title: "Active links", value: data?.active, detail: data ? data.total.toLocaleString() + " in total" : "All links" },
        { Icon: Eye, title: "Views", value: data?.views, detail: "All time" },
      ].map(({ Icon, title, value, detail }) => (
        <div key={title} data-dashboard-card="" className="min-w-0 rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-5">
          <span className="mb-4 grid size-8 place-items-center rounded-lg bg-primary/10 text-blue-400">
            <Icon size={16} aria-hidden="true" />
          </span>
          <div className="break-words text-xl font-semibold tabular-nums tracking-tight text-white sm:text-2xl">
            {value != null ? value.toLocaleString() : isError ? "—" : <Skeleton className="h-7 w-16" />}
          </div>
          <h2 className="mt-1 text-sm font-medium text-white">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
        </div>
      ))}
      {isError && <button type="button" onClick={() => void refetch()} className="col-span-2 text-left text-sm text-blue-400">Couldn’t refresh totals. Retry</button>}
    </section>
  );
}

export function LinksPageContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, refetch } = useLinks({
    page,
    search: search || undefined,
  });

  useEffect(() => {
    if (data && page > Math.max(1, data.totalPages)) {
      setPage(Math.max(1, data.totalPages));
    }
  }, [data, page]);

  return (
    <>
      <DashboardHeader
        title="Links"
        description="Manage and track all your short links"
      />

      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 md:p-8 xl:p-10">
        <LinkSummary />
        <div data-enter="second" className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search links..."
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {isError && (
          <div role="alert" className="flex items-center justify-between gap-3">
            <span>{data ? "Couldn’t refresh links. Showing saved results." : "Couldn’t load links."}</span>
            <Button variant="outline" onClick={() => void refetch()}>Retry</Button>
          </div>
        )}
        {isError && !data ? null : isLoading || (data && page > Math.max(1, data.totalPages)) ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : !data?.data.length ? (
          <div data-dashboard-card="" data-enter="" className="rounded-xl border border-dashed border-border/60 py-12 text-center">
            <Link2 className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-base font-medium">No links found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {search ? "Try a different search term" : "Create your first link to get started"}
            </p>
            {!search && (
              <LinkButton href="/dashboard/links/new" className="mt-6">
                <Plus className="mr-2 size-4" />
                Create Link
              </LinkButton>
            )}
          </div>
        ) : (
          <>
            <LinkTable links={data.data} />

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
