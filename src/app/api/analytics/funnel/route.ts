import { getDatabaseClient } from "@/lib/supabase/database";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getSessionUser(false);
  if (!user || user.isDemo || user.id !== process.env.SHARKVAULT_OWNER_ID)
    return new Response(null, {status:403});
  const now = new Date();
  const day = now.toISOString().slice(0,10);
  const {data,error} = await getDatabaseClient().rpc("sharkvault_funnel", {
    owner_uuid:user.id, start_at:day+"T00:00:00.000Z", end_at:now.toISOString()
  });
  if (error || !data?.[0]) return new Response(null, {status:503});
  return Response.json({day,...data[0]}, {headers:{"Cache-Control":"private, no-store"}});
}
