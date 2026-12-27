import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDatabaseClient } from "@/lib/supabase/database";
import {
  countUniqueVisitorsFromDb,
  getDateRangeFilter,
} from "@/lib/analytics";
import { getDemoLinks } from "@/lib/demo-store";

export async function GET(request: Request) {
  const session = await getSessionUser(false);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const period = (searchParams.get("period") ?? "daily") as
    | "daily"
    | "weekly"
    | "monthly";
  const linkId = searchParams.get("linkId");

  if (session.isDemo) {
    const links = getDemoLinks(session.id);
    const topLinks = links.slice(0, 10).map((l) => ({
      id: l.id,
      slug: l.slug,
      title: l.title,
      click_count: l.click_count,
      original_url: l.original_url,
      created_at: l.created_at,
      expires_at: l.expires_at,
      is_active: l.is_active,
    }));
    const totalClicks = links.reduce((sum, l) => sum + l.click_count, 0);

    return NextResponse.json({
      totalClicks,
      allTimeClicks: totalClicks,
      uniqueVisitors: totalClicks,
      timeSeries: [],
      countries: [],
      cities: [],
      devices: [],
      browsers: [],
      operatingSystems: [],
      referrers: [],
      topLinks,
    });
  }

  let supabase;
  try {
    supabase = getDatabaseClient();
  } catch (error) {
    console.error("Analytics database error:", error);
    return NextResponse.json(
      { error: "Database is not configured" },
      { status: 503 }
    );
  }

  const since = getDateRangeFilter(period).toISOString();

  let query = supabase
    .from("links")
    .select("id, slug, title, original_url, click_count, created_at, expires_at, is_active, click_events(count)")
    .eq("user_id", session.id)
    .gte("click_events.created_at", since)
    .order("created_at", { ascending: false });
  if (linkId) query = query.eq("id", linkId);
  const { data: userLinks, error } = await query;
  if (error) return NextResponse.json({ error: "Unable to load views" }, { status: 503 });

  const allLinks = userLinks ?? [];
  const allTimeClicks = allLinks.reduce((sum, l) => sum + l.click_count, 0);
  const ranked = allLinks.map(({ click_events, ...link }) => ({
    ...link, click_count: Number(click_events[0]?.count ?? 0),
  })).filter(link => link.click_count > 0).sort((a,b) => b.click_count - a.click_count);
  const topLinks = ranked.slice(0, 5);
  const totalClicks = ranked.reduce((sum, link) => sum + link.click_count, 0);
  if (searchParams.get("viewsOnly") === "1") {
    return NextResponse.json({ totalClicks, topLinks });
  }
  const linkIds = ranked.map(link => link.id);

  if (linkIds.length === 0) {
    return NextResponse.json({
      totalClicks: 0,
      allTimeClicks,
      uniqueVisitors: 0,
      timeSeries: [],
      countries: [],
      cities: [],
      devices: [],
      browsers: [],
      operatingSystems: [],
      referrers: [],
      topLinks: [],
    });
  }

  try {
    const uniqueVisitors = await countUniqueVisitorsFromDb(supabase, linkIds, since);

    return NextResponse.json({
      totalClicks,
      allTimeClicks,
      uniqueVisitors,
      timeSeries: [],
      countries: [],
      cities: [],
      devices: [],
      browsers: [],
      operatingSystems: [],
      referrers: [],
      topLinks,
    });
  } catch (error) {
    console.error("Analytics fetch error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
