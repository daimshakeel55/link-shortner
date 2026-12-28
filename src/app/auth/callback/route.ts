import { cookies } from "next/headers";
import { hasAccess } from "@/lib/auth/access";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const jar = await cookies();
  const recovery = jar.get("sv-recovery")?.value === "1";
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (!code) {
    return NextResponse.redirect(
      new URL("/forgot-password?expired=1", origin)
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(
      new URL("/login?error=auth_not_configured", origin)
    );
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/forgot-password?expired=1", origin));
  }

  if (!hasAccess(data.user)) {
    await supabase.auth.signOut({ scope: "local" });
    return NextResponse.redirect(new URL("/login?error=access_denied", origin));
  }

  if (recovery || ("redirectType" in data && data.redirectType === "recovery")) {
    const response = NextResponse.redirect(new URL("/reset-password", origin));
    response.cookies.set("sv-recovery", "", { path: "/auth/callback", maxAge: 0 });
    return response;
  }

  const destination =
    next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  return NextResponse.redirect(new URL(destination, origin));
}
