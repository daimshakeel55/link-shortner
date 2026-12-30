import { getDatabaseClient } from "@/lib/supabase/database";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin")
    return new Response(null, {status:403});
  if (Number(request.headers.get("content-length")) > 64)
    return new Response(null, {status:413});
  const id = await request.text();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
    return new Response(null, {status:400});
  const now = Date.now();
  const { error } = await getDatabaseClient().from("click_events")
    .update({continued_at: new Date(now).toISOString()})
    .eq("id", id).eq("continue_tracked", true).is("continued_at", null)
    .gte("created_at", new Date(now - 86400000).toISOString());
  return new Response(null, {status: error ? 503 : 204});
}
