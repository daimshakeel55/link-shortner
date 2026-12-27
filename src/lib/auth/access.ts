import type { User } from "@supabase/supabase-js";

// Keep existing accounts. Only trust invitation metadata from Supabase Auth.
const registrationClosedAt = Date.parse("2026-12-27T12:43:36.269Z");

export function hasAccess(user: User | null): user is User {
  return !!user && (Date.parse(user.created_at) < registrationClosedAt ||
    Boolean(user.invited_at && user.email_confirmed_at));
}
