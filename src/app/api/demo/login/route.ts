import { cookies } from "next/headers";
import { DEMO_COOKIE } from "@/lib/demo-store";
import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({ error: "SharkVault is invite only." }, { status: 403 });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE);
  return NextResponse.json({ success: true });
}
