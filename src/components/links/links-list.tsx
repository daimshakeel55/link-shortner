"use client";

import { useEffect, useState } from "react";
import {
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
import { useLinks } from "@/hooks/use-links";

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
