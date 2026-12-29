import { cache } from "react";
import { hasAccess } from "@/lib/auth/access";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createClient,
  getSupabaseClientDiagnostics,
} from "@/lib/supabase/server";
import {
  DEMO_COOKIE,
} from "@/lib/demo-store";
import type { Database } from "@/types/database";

export interface SessionUser {
  id: string;
  isDemo: boolean;
  email?: string;
  bio?: string;
  avatarUrl?: string | null;
  fullName?: string;
  username?: string;
}

export interface SessionDiagnostics {
  step: string;
  ok: boolean;
  detail?: string;
}

type ProfileRow = {
  email: string;
  avatar_url: string | null;
  full_name: string | null;
};

async function fetchProfile(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("email, full_name, avatar_url")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function diagnoseSession(): Promise<SessionDiagnostics[]> {
  const steps: SessionDiagnostics[] = [];

  const env = getSupabaseClientDiagnostics();
  steps.push({
    step: "env.NEXT_PUBLIC_SUPABASE_URL",
    ok: env.hasUrl,
    detail: env.urlPrefix ?? "missing",
  });
  steps.push({
    step: "env.NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ok: env.hasAnonKey,
    detail: env.anonKeyPrefix ? `${env.anonKeyPrefix}...` : "missing",
  });
  steps.push({
    step: "isSupabaseConfigured()",
    ok: env.configured,
  });

  try {
    const supabase = await createClient();
    steps.push({
      step: "createClient()",
      ok: Boolean(supabase),
      detail: supabase ? "client created" : "returned null",
    });

    if (!supabase) return steps;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    steps.push({
      step: "supabase.auth.getUser()",
      ok: !authError,
      detail: authError?.message ?? (user ? `user ${user.id}` : "no user"),
    });

    if (user) {
      try {
        const profile = await fetchProfile(supabase, user.id);
        steps.push({
          step: "profiles.select",
          ok: true,
          detail: profile ? "profile found" : "no profile row",
        });
      } catch (profileError) {
        steps.push({
          step: "profiles.select",
          ok: false,
          detail: String(profileError),
        });
      }
    }

    return steps;
  } catch (error) {
    steps.push({
      step: "diagnoseSession",
      ok: false,
      detail: String(error),
    });
    return steps;
  }
}

export const getSessionUser = cache(async function getSessionUser(includeProfile = true): Promise<SessionUser | null> {
  try {
    const supabase = await createClient();

    if (supabase) {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError && authError.name !== "AuthSessionMissingError") {
        console.error("Auth session lookup failed:", authError.message);
      }

      if (hasAccess(user)) {
        if (!includeProfile) return { id: user.id, isDemo: false };
        const metadata = user.user_metadata ?? {};
        let profile: ProfileRow | null = null;

        try {
          profile = await fetchProfile(supabase, user.id);
        } catch (profileError) {
          console.error("Profile lookup failed:", profileError);
        }

        return {
          id: user.id,
          isDemo: false,
          email: profile?.email ?? user.email ?? undefined,
          bio: typeof metadata.sharkvault_bio === "string" ? metadata.sharkvault_bio : "",
          avatarUrl: profile?.avatar_url ?? null,
          fullName:
            profile?.full_name ??
            (typeof metadata.full_name === "string"
              ? metadata.full_name
              : undefined),
          username:
            (typeof metadata.username === "string"
              ? metadata.username
              : undefined),
        };
      }
    }

    return null;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Dynamic server usage")
    ) {
      throw error;
    }

    console.error("getSessionUser failed:", error);
    return null;
  }
});

export async function clearDemoSession() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE);
}
