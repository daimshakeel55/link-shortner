import { getDatabaseClient } from "@/lib/supabase/database";
import { countUniqueVisitorsFromDb } from "@/lib/analytics";
import { getDemoLinks } from "@/lib/demo-store";

import type { SessionUser } from "@/lib/auth/session";

export async function getDashboardStats(session: SessionUser) {
  if (session.isDemo) {
    const links = getDemoLinks(session.id);
    const totalViews = links.reduce((sum, link) => sum + link.click_count, 0);

    return {
      totalLinks: links.length,
      totalViews,
      uniqueVisitors: totalViews,
    };
  }

  const supabase = getDatabaseClient();
  const allLinks: {id:string; click_events:{count:number}[]}[] = [];
  for (;;) {
    const {data,error,count} = await supabase.from("links")
      .select("id, click_events(count)", {count:"exact"})
      .eq("user_id",session.id).order("id").range(allLinks.length,allLinks.length+999);
    if (error || !data || count === null) throw new Error("Stats unavailable");
    allLinks.push(...data);
    if (!data.length || allLinks.length >= count) break;
  }
  const linkIds = allLinks.map((link) => link.id);
  const totalViews = allLinks.reduce((sum, link) => sum + Number(link.click_events[0]?.count ?? 0), 0);

  const uniqueVisitors = await countUniqueVisitorsFromDb(supabase, linkIds);

  return {
    totalLinks: allLinks.length,
    totalViews,
    uniqueVisitors,
  };
}
