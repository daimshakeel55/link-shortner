"use client";

import { Eye } from "lucide-react";
import type { Link } from "@/types";
import { getShortUrl } from "@/lib/slug";
import { LinkActions } from "./link-actions";

type Row = Pick<Link, "id" | "slug" | "original_url" | "created_at" | "click_count"> & { shortUrl?: string };
interface Props {
  links: Row[];
  ranked?: boolean;
  onQr?: (id: string) => void;
}

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export function LinkTable({ links, ranked, onQr }: Props) {
  return (
    <div className="@container overflow-hidden rounded-xl border border-border/60 bg-card/40">
      <table aria-label={ranked ? "Top links" : "Your links"} className="block w-full text-left text-sm @3xl:table @3xl:table-fixed">
        <thead className="block bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground @3xl:table-header-group">
          <tr className="flex items-center justify-between @3xl:table-row">
            <th className="px-4 py-4 font-medium @3xl:pl-6">Link</th>
            <th className="w-28 px-4 py-4 text-right font-medium">
              <span className="inline-flex items-center gap-1 align-middle"><Eye className="size-3.5" aria-hidden="true" />Views</span>
            </th>
            <th className="hidden w-40 px-6 font-medium @3xl:table-cell">Created</th>
            <th className="hidden w-56 px-6 text-right font-medium @3xl:table-cell">Actions</th>
          </tr>
        </thead>
        <tbody className="block @3xl:table-row-group">
          {links.map((link, index) => {
            const shortUrl = link.shortUrl ?? getShortUrl(link.slug);
            const created = date.format(new Date(link.created_at));
            return (
              <tr key={link.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center border-t border-border/60 @3xl:table-row">
                <td className="min-w-0 py-4 pl-4 pr-1 @3xl:py-5 @3xl:pl-6">
                  <div title={shortUrl} className="truncate text-base font-semibold @3xl:text-lg">
                    {ranked && <span className="mr-2 text-xs text-muted-foreground">{index + 1}.</span>}
                    {shortUrl}
                  </div>
                  <div className="mt-1.5 truncate text-[13px] text-muted-foreground" title={link.original_url}>{link.original_url}</div>
                  <div className="mt-1 text-xs text-muted-foreground @3xl:hidden">Created {created}</div>
                </td>
                <td className="px-4 text-right text-base font-semibold tabular-nums">{link.click_count.toLocaleString("en-US")}</td>
                <td className="hidden px-6 text-sm text-muted-foreground @3xl:table-cell">{created}</td>
                <td className="col-span-2 px-2 pb-3 @3xl:pr-4 @3xl:pb-0">
                  <div className="flex items-center justify-end">
                    <LinkActions id={link.id} shortUrl={shortUrl} destination={link.original_url}
                      onQr={onQr ? () => onQr(link.id) : undefined} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
