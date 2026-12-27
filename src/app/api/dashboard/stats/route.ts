import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/dashboard-stats";

export async function GET() {
  const session = await getSessionUser(false);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await getDashboardStats(session));
  } catch {
    return NextResponse.json({ error: "Stats unavailable" }, { status: 503 });
  }
}
