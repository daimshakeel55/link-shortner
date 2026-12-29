"use client";

import styles from "./country-views.module.css";
import { useQuery } from "@tanstack/react-query";
import { Globe2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const regions = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
type Row = { code: string; views: number };

export function CountryViews({ period, label }: { period: string; label: string }) {
  const {data, isError, refetch} = useQuery<Row[]>({
    queryKey: ["analytics", "countries", period],
    queryFn: async ({signal}) => {
      const response = await fetch("/api/analytics?audience=countries&period=" + encodeURIComponent(period), {signal});
      if (!response.ok) throw new Error("Country views unavailable");
      return (await response.json()).rows ?? [];
    },
    staleTime: 60000, refetchInterval: 60000, retry: 1,
  });

  return (
    <section aria-labelledby="country-title" className="space-y-5 pt-5">
      <h2 id="country-title" className="text-lg font-semibold">Views by country</h2>
      <div data-dashboard-card="" className="rounded-xl border border-border/60 bg-card/50 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-primary/10 p-2 text-primary"><Globe2 size={18} /></span>
        <div>
          
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </div>
      {isError && <p role="alert" className="mt-4 text-sm">Couldn’t refresh country views.
        <button className="ml-3 text-blue-400 underline" onClick={() => void refetch()}>Retry</button></p>}
      {!data ? (!isError && <Skeleton className="mt-5 h-32 w-full" />) :
        !data.length ? <p className="mt-5 text-sm text-muted-foreground">No views in this period.</p> :
        <div className={`${styles.scroll} mt-4 max-h-[26rem] overflow-y-auto pr-3`}>
          <table className="w-full text-left text-sm" aria-labelledby="country-title">
            <thead className="bg-transparent text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th scope="col" className="py-3 font-medium">Country</th><th scope="col" className="py-3 pr-2 text-right font-medium">Views</th></tr>
            </thead>
            <tbody>{data.map(({code, views}) => {
              const name = code && regions.of(code);
              return <tr key={code} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                <th scope="row" className="py-3 pr-3 font-medium">
                  <span className="flex items-center gap-3">
                    <span className="relative size-5 shrink-0 overflow-hidden rounded-full bg-slate-800">
                      <Globe2 className="size-5 text-muted-foreground" aria-hidden="true" />
                      {name && <img src={"https://flagcdn.com/w80/" + code.toLowerCase() + ".png"}
                        alt="" loading="lazy" referrerPolicy="no-referrer" width={20} height={20}
                        className="absolute inset-0 size-full object-cover"
                        onError={event => { event.currentTarget.hidden = true; }} />}
                    </span>
                    {name || "Unknown"}
                  </span>
                </th>
                <td className="pr-2 text-right font-semibold tabular-nums text-white">{views.toLocaleString()}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      </div>
    </section>
  );
}
