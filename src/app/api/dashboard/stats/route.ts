import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/dashboard-stats";

import { getDatabaseClient } from "@/lib/supabase/database";
import { getDemoLinks } from "@/lib/demo-store";

type SummaryLink = { is_active: boolean; expires_at: string | null; click_count: number };

function summarize(links: SummaryLink[]) {
  const now = Date.now();
  const active = links.filter(link => link.is_active &&
    (!link.expires_at || Date.parse(link.expires_at) >= now));
  return NextResponse.json({
    active: active.length,
    total: links.length,
    views: links.reduce((sum, link) => sum + link.click_count, 0),
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: Request) {
  const session = await getSessionUser(false);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (new URL(request.url).searchParams.get("summary") === "links") {
      if (session.isDemo) return summarize(getDemoLinks(session.id));
      const db = getDatabaseClient();
      const links: SummaryLink[] = [];
      do {
        const {data, count, error} = await db.from("links")
          .select("is_active, expires_at, click_events(count)", {count:"exact"})
          .eq("user_id", session.id).order("id").range(links.length, links.length + 999);
        if (error || !data || count === null) throw new Error("Link summary unavailable");
        links.push(...data.map(row => ({...row, click_count: Number(row.click_events[0]?.count ?? 0)})));
        if (!data.length || links.length >= count) break;
      } while (true);
      return summarize(links);
    }
    return NextResponse.json(await getDashboardStats(session));
  } catch {
    return NextResponse.json({ error: "Stats unavailable" }, { status: 503 });
  }
}
