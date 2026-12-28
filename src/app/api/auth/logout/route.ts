import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { clearDemoSession } from "@/lib/auth/session";

export async function POST() {
  const supabase = await createClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return NextResponse.json({ error: "Sign out failed" }, { status: 503 });
    }
  }
  await clearDemoSession();
  return NextResponse.json({ success: true });
}
