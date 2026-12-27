import { getSessionUser } from "@/lib/auth/session";

const headers = { "Cache-Control": "private, no-store" };
const day = 86400000;
const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);
type Entry = { id: number; title: string; alias?: string };
type Stat = { date: string; revenue: number; impression: number };

async function report<T>(path: string, ttl = 300): Promise<T[]> {
  const token = process.env.ADSTERRA_API_KEY;
  if (!token) throw new Error("Configuration");
  const res = await fetch("https://api3.adsterratools.com/publisher/" + path, {
    headers: { "X-API-Key": token, Accept: "application/json" },
    next: { revalidate: ttl },
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error("Publisher HTTP " + res.status);
  const data = await res.json();
  if (!Array.isArray(data?.items)) throw new Error("Publisher response");
  return data.items;
}

export async function GET(request: Request) {
  const user = await getSessionUser(false);
  if (!user || user.isDemo || user.id !== process.env.SHARKVAULT_OWNER_ID) {
    return new Response(null, { status: 403, headers });
  }
  try {
    const domains = await report<Entry>("domains.json");
    const domain = domains.find(d => d.title?.toLowerCase().replace(/^www\./, "") === "sharkvault.net");
    if (!domain?.id) throw new Error("Domain unavailable");
    const now = Date.now();
    const today = date(now);
    const stats = async (start: string, end: string, placement?: number) => {
      const query = new URLSearchParams({
        domain: String(domain.id), start_date: start, finish_date: end, group_by: "date"
      });
      if (placement) query.append("placement_ids[]", String(placement));
      const rows = await report<Stat>("stats.json?" + query, end < today ? 86400 : 300);
      return rows.map(r => {
        const revenue = Number(r.revenue), impressions = Number(r.impression);
        if (!r.date || !Number.isFinite(revenue) || !Number.isFinite(impressions)) {
          throw new Error("Invalid stats");
        }
        return { date: r.date, revenue, impressions };
      });
    };
    if (new URL(request.url).searchParams.get("history") === "1") {
      const year = new Date(now).getUTCFullYear();
      const years = Array.from({ length: year - 2016 }, (_, i) => 2016 + i);
      const prior = await Promise.all(years.map(y =>
        stats(y === 2016 ? "2016-12-17" : y + "-01-01", y + "-12-31")
      ));
      return Response.json({ prior: prior.flat().reduce((n,r) => n + r.revenue, 0) }, { headers });
    }
    const start = date(now - 30 * day);
    const [daily, placements] = await Promise.all([
      stats(today.slice(0,4) + "-01-01", today),
      report<Entry>("domain/" + domain.id + "/placements.json").catch(() => []),
    ]);
    const beforeJanuary = start.slice(0,4) !== today.slice(0,4)
      ? await stats(start, start.slice(0,4) + "-12-31") : [];
    const breakdown = await Promise.all(placements.map(async p => ({
      name: p.alias || p.title || String(p.id),
      rows: await stats(start, today, p.id).catch(() => null)
    })));
    return Response.json({
      today, yearTotal: daily.reduce((sum,row) => sum + row.revenue, 0),
      daily: [...beforeJanuary, ...daily.filter(r => r.date >= start)], breakdown,
      updated: new Date().toISOString()
    }, { headers });
  } catch (error) {
    console.warn("Earnings unavailable", error instanceof Error && /^Publisher HTTP \d+$/.test(error.message) ? error.message : "Report unavailable");
    return Response.json({ error: "Report unavailable" }, { status: 502, headers });
  }
}
