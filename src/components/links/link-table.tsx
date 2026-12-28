"use client";

import { Eye } from "lucide-react";
import type { Link } from "@/types";
import { getShortUrl } from "@/lib/slug";
import { LinkActions } from "./link-actions";

type Row = Pick<Link, "id" | "slug" | "title" | "original_url" | "created_at" | "click_count" | "is_active"> & { shortUrl?: string };
interface Props {
  links: Row[];
  ranked?: boolean;
}

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export function LinkTable({ links, ranked }: Props) {
  return (
    <div data-dashboard-card="" className="@container overflow-hidden rounded-xl border border-border/60 bg-card/40">
      <table aria-label={ranked ? "Top links" : "Your links"} className="block w-full text-left text-sm @3xl:table @3xl:table-fixed">
        <thead className="block bg-secondary/50 text-sm uppercase tracking-wider text-muted-foreground @3xl:table-header-group">
          <tr className="flex items-center justify-between @3xl:table-row">
            <th className="px-4 py-5 font-medium @3xl:pl-6">Link</th>
            <th className="w-32 px-4 py-5 text-right font-medium">
              <span className="inline-flex items-center gap-1 align-middle"><Eye className="size-4" aria-hidden="true" />Views</span>
            </th>
            <th className="hidden w-48 px-6 font-medium @3xl:table-cell">Created</th>
            {!ranked && <th className="hidden w-56 px-6 text-right font-medium @3xl:table-cell">Actions</th>}
          </tr>
        </thead>
        <tbody className="block @3xl:table-row-group">
          {links.map((link, index) => {
            const shortUrl = link.shortUrl ?? getShortUrl(link.slug);
            const created = date.format(new Date(link.created_at));
            return (
              <tr key={link.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center border-t border-border/60 @3xl:table-row">
                <td className="min-w-0 py-4 pl-4 pr-1 @3xl:py-6 @3xl:pl-6">
                  {link.title && <div title={link.title} className="truncate text-base font-semibold">{link.title}</div>}
                  <div title={shortUrl} className={link.title ? "mt-1 truncate text-sm text-blue-400" : "truncate text-base font-semibold"}>
                    {ranked && <span className="mr-2 text-base text-muted-foreground">{index + 1}.</span>}
                    {shortUrl}
                  </div>
                  <div className="mt-1.5 truncate text-sm text-muted-foreground" title={link.original_url}>{link.original_url}</div>
                  <div className="mt-2 text-base text-muted-foreground @3xl:hidden">Created {created}</div>
                </td>
                <td className="px-4 text-right text-base font-semibold tabular-nums">{link.click_count.toLocaleString("en-US")}</td>
                <td className="hidden px-6 text-base whitespace-nowrap text-foreground/85 @3xl:table-cell">{created}</td>
                {!ranked && (<td className="col-span-2 px-2 pb-3 @3xl:pr-4 @3xl:pb-0">
                  <div className="flex items-center justify-end">
                    <LinkActions title={link.title} id={link.id} shortUrl={shortUrl} destination={link.original_url} active={link.is_active} />
                  </div>
                </td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
