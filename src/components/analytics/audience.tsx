"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, Monitor, Smartphone, Tablet, Globe, Layers } from "lucide-react";

const colors = ["#2864eb","#438aff","#63a3ff","#88bbff","#b1d4ff","#d8eaff","#ffffff"];
type Report = {total:number; rows:{name:string;count:number}[]};
const percent = (n:number) => n > 0 && n < 0.5 ? "<1%" : Math.round(n) + "%";

export function Audience({period}:{period:string}) {
  const [tab,setTab] = useState("Devices");
  const {data,isError,refetch} = useQuery<Report>({
    queryKey:["analytics","audience",period,tab],
    queryFn: async ({signal}) => {
      const response = await fetch(`/api/analytics?period=${period}&audience=${tab.toLowerCase()}`,{signal});
      if (!response.ok) throw new Error("Audience unavailable");
      return response.json();
    },
    staleTime:60000,refetchInterval:120000,retry:1,
  });
  let offset = 0;
  const rows = (data?.rows ?? []).map(({name,count},i,items) => {
    const share = count * 100 / (data?.total || 1);
    const start = offset;
    offset += share;
    return {name,count,share,color:colors[Math.round(i * (colors.length - 1) / Math.max(1, items.length - 1))],start,end:offset};
  });
  const first = rows[0];
  return (
    <section aria-labelledby="audience-title" className="space-y-5 pt-5">
      <h2 id="audience-title" className="text-lg font-semibold">Audience</h2>
      <div data-dashboard-card="" className="rounded-xl border border-border/60 bg-card/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-2 text-primary"><Users size={19}/></span>
          <div>
            <p className="text-sm text-muted-foreground">{data ? "Based on " + data.total.toLocaleString() + (data.total === 1 ? " view" : " views") : isError ? "Unavailable" : "Loading…"}</p>
          </div>
        </div>
        <div role="group" aria-label="Audience breakdown" className="flex rounded-full border border-border bg-background/50 p-1">
          {["Devices","Browsers"].map(name => <button key={name} onClick={()=>setTab(name)} aria-pressed={tab===name}
            className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-white/10 aria-pressed:text-foreground">{name}</button>)}
        </div>
      </div>
      {first ? <div className="mt-6 flex flex-col items-center gap-7 sm:flex-row sm:gap-10">
        <div aria-hidden="true" className="grid size-36 shrink-0 place-items-center rounded-full p-3.5"
          style={{background:"conic-gradient("+rows.map(row=>row.color+" "+row.start+"% "+row.end+"%").join(",")+")"}}>
          <div className="flex size-full flex-col items-center justify-center rounded-full bg-card">
            <strong className="text-2xl">{percent(first.share)}</strong>
            <span className="max-w-full truncate px-2 text-xs text-muted-foreground">{first.name}</span>
          </div>
        </div>
        <ul className="w-full min-w-0 space-y-4">{rows.map(row=>{
          const Icon = row.name==="Desktop"?Monitor:row.name==="Mobile"?Smartphone:row.name==="Tablet"?Tablet:row.name==="Other"?Layers:Globe;
          return <li key={row.name} title={row.count.toLocaleString()+" views"}>
            <div className="mb-2 flex items-center gap-2 text-sm">
              <span className="size-2 rounded-full" style={{backgroundColor:row.color}}/>
              <Icon size={16} className="text-muted-foreground"/>{row.name}
              <strong className="ml-auto tabular-nums">{percent(row.share)}</strong>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full motion-safe:transition-[width]" style={{width:row.share+"%",backgroundColor:row.color}}/>
            </div>
          </li>;
        })}</ul>
      </div> : <div className="grid min-h-32 place-items-center text-sm text-muted-foreground">
        {isError ? <button className="cursor-pointer underline" onClick={()=>refetch()}>Retry loading audience</button> : data ? "No views during this period." : <div className="size-20 animate-pulse rounded-full border-8 border-secondary"/>}
      </div>}
      </div>
    </section>
  );
}
