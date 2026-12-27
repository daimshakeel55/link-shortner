"use client";

import { useState } from "react";
import {
  Link2,
  Plus,
  Search,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/sidebar";
import { LinkButton } from "@/components/shared/link-button";
import { LinkActions } from "@/components/links/link-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLinks } from "@/hooks/use-links";
import { getShortUrl } from "@/lib/slug";

const STATUS_LABELS: Record<string, string> = {
  all: "All",
  active: "Active",
  inactive: "Inactive",
};

export function LinksPageContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [qrId, setQrId] = useState<string | null>(null);

  const { data, isLoading } = useLinks({
    page,
    search: search || undefined,
    status: status === "all" ? undefined : status,
  });

  return (
    <>
      <DashboardHeader
        title="Links"
        description="Manage and track all your short links"
      >
        <LinkButton href="/dashboard/links/new" className="w-full sm:w-auto">
          <Plus className="mr-2 size-4" />
          Create Link
        </LinkButton>
      </DashboardHeader>

      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 md:p-8">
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
          <Select
            value={status}
            onValueChange={(v) => {
              if (v) setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-40">
              <span className="flex flex-1 text-left">{STATUS_LABELS[status]}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : !data?.data.length ? (
          <div data-enter="" className="rounded-xl border border-dashed border-border/60 py-12 text-center">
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
            <div data-sequence="" className="divide-y divide-border/60 rounded-xl border border-border/60">
              {data.data.map((link) => {
                const shortUrl = link.shortUrl ?? getShortUrl(link.slug);

                return (
                  <div
                    key={link.id}
                    className="flex flex-col gap-3 px-4 py-4 first:rounded-t-xl last:rounded-b-xl sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="max-w-full truncate text-base font-semibold sm:text-[17px]">
                          {shortUrl}
                        </p>
                        {!link.is_active && (
                          <Badge variant="secondary">Off</Badge>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {link.original_url}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-base font-semibold">{link.click_count}</p>
                        <p className="text-sm text-muted-foreground">views</p>
                      </div>

                      <LinkActions id={link.id} shortUrl={shortUrl} destination={link.original_url} onQr={() => setQrId(link.id)} />
                    </div>
                  </div>
                );
              })}
            </div>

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



      <Dialog open={!!qrId} onOpenChange={() => setQrId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>QR Code</DialogTitle>
          </DialogHeader>
          {qrId && (
            <div data-enter="third" className="flex flex-col items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/qr/${qrId}`}
                alt="QR Code"
                className="rounded-xl border border-border"
                width={256}
                height={256}
              />
              <LinkButton href={`/api/qr/${qrId}`} variant="outline" download={`qr-${qrId}.png`}>
                Download PNG
              </LinkButton>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
