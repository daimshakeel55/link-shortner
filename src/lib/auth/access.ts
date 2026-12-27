import type { User } from "@supabase/supabase-js";

export function hasAccess(user: User | null): user is User {
  const owner = process.env.SHARKVAULT_OWNER_ID;
  return !!owner && !!user && user.id === owner;
}
