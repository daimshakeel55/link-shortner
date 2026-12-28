import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { hasAccess } from "@/lib/auth/access";

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  if (!["https://sharkvault.net", "https://www.sharkvault.net"].includes(origin) ||
      request.headers.get("origin") !== origin ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 403 });
  }
  const input = forgotPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  const owner = process.env.SHARKVAULT_OWNER_ID;
  const admin = createAdminClient();
  const client = await createClient();
  const unavailable = () => new Response(null, { status: 503 });
  if (!owner || !admin || !client) return unavailable();
  const { data, error } = await admin.auth.admin.getUserById(owner);
  if (error || !hasAccess(data.user) || !data.user.email) return unavailable();
  if (data.user.email.toLowerCase() === input.data.email.toLowerCase()) {
    const result = await client.auth.resetPasswordForEmail(data.user.email, {
      redirectTo: origin + "/auth/callback",
    });
    if (result.error) return unavailable();
  }
  const response = NextResponse.json({ ok: true });
  // Only a routing hint. The callback still requires a valid exchange and owner ID.
  response.cookies.set("sv-recovery", "1", {
    httpOnly: true, secure: true, sameSite: "lax", path: "/auth/callback", maxAge: 3600,
  });
  return response;
}
