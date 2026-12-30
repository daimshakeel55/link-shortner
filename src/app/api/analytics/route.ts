import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDatabaseClient } from "@/lib/supabase/database";
import {
  countUniqueVisitorsFromDb,
  getDateRangeFilter,
} from "@/lib/analytics";
import { getDemoLinks } from "@/lib/demo-store";

function dashboardRange(key: string, now = Date.now()) {
  // Pakistan Standard Time (UTC+5). Use UTC arithmetic for month rollover.
  const offset = 5 * 3600000;
  const local = new Date(now + offset);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  const day = local.getUTCDate();
  const start = (m: number, d = 1) => new Date(Date.UTC(year, m, d) - offset).toISOString();
  switch (key) {
    case "today": return { since: start(month, day) };
    case "week": return { since: start(month, day - 6) };
    case "thisMonth": return { since: start(month) };
    case "lastMonth": return { since: start(month - 1), until: start(month) };
    case "threeMonths": return { since: start(month - 2) };
    default: return null;
  }
}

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

  const range = dashboardRange(period);
  const since = range?.since ?? getDateRangeFilter(period).toISOString();

  if (searchParams.get("snapshot") === "1" && range && !linkId) {
    const until = range.until ?? new Date().toISOString();
    const countries = new Map<string,number>();
    const devices = new Map<string,number>();
    const browsers = new Map<string,number>();
    let totalClicks = 0;
    let offset = 0;
    for (;;) {
      const {data, error} = await supabase.rpc("sharkvault_breakdown", {
        owner_uuid: session.id, start_at: since, end_at: until
      }).order("country_code").order("device_group").order("browser_group").range(offset, offset+499);
      if (error || !data) return NextResponse.json({error:"Report unavailable"},{status:503});
      for (const row of data) {
        const n = Number(row.views);
        totalClicks += n;
        countries.set(row.country_code,(countries.get(row.country_code) ?? 0)+n);
        devices.set(row.device_group,(devices.get(row.device_group) ?? 0)+n);
        browsers.set(row.browser_group,(browsers.get(row.browser_group) ?? 0)+n);
      }
      if (data.length < 500) break;
      offset += data.length;
    }
    const groups = (map: Map<string,number>) => Array.from(map, ([name,count]) => ({name,count}))
      .sort((a,b) => b.count-a.count || a.name.localeCompare(b.name));
    return NextResponse.json({totalClicks, devices: groups(devices), browsers: groups(browsers),
      countries: groups(countries).map(({name,count}) => ({code:name,views:count}))},
      {headers:{"Cache-Control":"private, no-store"}});
  }

  const audience = searchParams.get("audience");
  if (audience === "countries") {
    const until = range?.until ?? new Date().toISOString();
    const counts = new Map<string, number>();
    let offset = 0;
    let total: number | null = null;
    // Keep the date boundary fixed and page past the database response limit.
    for (;;) {
      let events = supabase.from("click_events")
        .select("country, links!inner(user_id)", offset === 0 ? {count:"exact"} : {})
        .eq("links.user_id", session.id)
        .gte("created_at", since).lt("created_at", until)
        .order("created_at").order("id");
      if (linkId) events = events.eq("link_id", linkId);
      const { data, error, count } = await events.range(offset, offset + 999);
      if (error || !data) {
        return NextResponse.json({error:"Country views unavailable"}, {status:503});
      }
      if (offset === 0) total = count;
      if (!data.length) break;
      for (const event of data) {
        const raw = event.country?.trim().toUpperCase() ?? "";
        const code = /^[A-Z]{2}$/.test(raw) && !["XX","ZZ"].includes(raw) ? raw : "";
        counts.set(code, (counts.get(code) ?? 0) + 1);
      }
      offset += data.length;
      if (total !== null && offset >= total) break;
    }
    const rows = Array.from(counts, ([code, views]) => ({code, views}))
      .sort((a,b) => b.views - a.views || a.code.localeCompare(b.code));
    return NextResponse.json({rows}, {headers:{"Cache-Control":"private, no-store"}});
  }
  if (audience === "devices" || audience === "browsers") {
    const groups = audience === "devices"
      ? [["Desktop", "desktop"], ["Mobile", "mobile"], ["Tablet", "tablet"]]
      : [["Chrome", "Chrome%"], ["Safari", "%Safari%"], ["Firefox", "Firefox%"],
         ["Edge", "Edge%"], ["Opera", "Opera%"], ["Samsung Internet", "Samsung Internet%"]];
    const until = range?.until ?? new Date().toISOString();
    const db = supabase;
    const userId = session.id;
    async function countGroup(pattern?: string) {
      let q = db.from("click_events")
        .select("id, links!inner(user_id)", {head:true, count:"exact"})
        .eq("links.user_id", userId).gte("created_at", since).lt("created_at", until);
      if (linkId) q = q.eq("link_id", linkId);
      if (pattern) q = audience === "devices" ? q.eq("device", pattern) : q.ilike("browser", pattern);
      const result = await q;
      if (result.error || result.count == null) throw new Error("Audience unavailable");
      return result.count;
    }
    try {
      const [total, ...counts] = await Promise.all([countGroup(), ...groups.map(([,pattern]) => countGroup(pattern))]);
      const rows = groups.map(([name], i) => ({name, count: counts[i]}));
      rows.push({name:"Other", count:total - counts.reduce((a,b) => a+b,0)});
      return NextResponse.json({total, rows:rows.filter(row => row.count > 0).sort((a,b) => b.count-a.count)},
        {headers:{"Cache-Control":"private, no-store"}});
    } catch {
      return NextResponse.json({error:"Audience unavailable"}, {status:503});
    }
  }

  let query = supabase
    .from("links")
    .select("id, slug, title, original_url, click_count, created_at, expires_at, is_active, click_events(count)")
    .eq("user_id", session.id)
    .gte("click_events.created_at", since)
    .order("created_at", { ascending: false });
  if (range?.until) query = query.lt("click_events.created_at", range.until);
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
