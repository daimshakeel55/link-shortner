import { getSessionUser } from "@/lib/auth/session";

const headers = { "Cache-Control": "private, no-store" };
const day = 86400000;
const date = (ms: number) => new Date(ms).toISOString().slice(0, 10);
type Entry = { id: number; title: string; alias?: string };
type Stat = { date: string; clicks: number; cpm: number; revenue: number; impression: number };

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
    const days = new URL(request.url).searchParams.get("days") === "7" ? 7 : 5;
    const now = Date.now();
    const today = date(now);
    const params = new URLSearchParams({
      domain: String(domain.id), start_date: date(now - (days - 1) * day),
      finish_date: today, group_by: "date",
    });
    const rows = await report<Stat>("stats.json?" + params);
    const daily = Array.from({ length: days }, (_, i) => {
      const dayKey = date(now - i * day);
      const row = rows.find(r => r.date === dayKey);
      const impressions = Number(row?.impression ?? 0);
      const clicks = Number(row?.clicks ?? 0);
      const revenue = Number(row?.revenue ?? 0);
      const cpm = Number(row?.cpm ?? (impressions ? revenue * 1000 / impressions : 0));
      if (![impressions, clicks, revenue, cpm].every(Number.isFinite)) throw new Error("Invalid stats");
      return { date: dayKey, impressions, clicks, revenue, cpm };
    });
    return Response.json({ daily }, { headers });
  } catch (error) {
    console.warn("Earnings unavailable", error instanceof Error && /^Publisher HTTP \d+$/.test(error.message) ? error.message : "Report unavailable");
    return Response.json({ error: "Report unavailable" }, { status: 502, headers });
  }
}
