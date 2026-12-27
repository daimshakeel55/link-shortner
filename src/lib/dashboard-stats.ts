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
  const { data: links, error } = await supabase
    .from("links")
    .select("id, click_count")
    .eq("user_id", session.id);

  if (error) throw error;

  const allLinks = links ?? [];
  const linkIds = allLinks.map((link) => link.id);
  const totalViews = allLinks.reduce((sum, link) => sum + link.click_count, 0);

  const uniqueVisitors = await countUniqueVisitorsFromDb(supabase, linkIds);

  return {
    totalLinks: allLinks.length,
    totalViews,
    uniqueVisitors,
  };
}
