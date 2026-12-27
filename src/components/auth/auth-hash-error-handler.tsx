"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

function readHashAuthError() {
  if (typeof window === "undefined" || !window.location.hash) {
    return null;
  }

  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const description = params.get("error_description");
  const code = params.get("error_code");
  const error = params.get("error");

  if (!description && !code && !error) {
    return null;
  }

  return description ?? code ?? error ?? "Authentication failed";
}

/** Handles Supabase auth errors in URL hash (not visible to server middleware). */
export function AuthHashErrorHandler() {
  const router = useRouter();

  const [invited, setInvited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (params.get("type") === "invite" && params.has("access_token")) {
      window.history.replaceState(null, "", window.location.pathname);
      setInvited(true);
      setBusy(true);
      void (async () => {
        try {
          const client = createClient();
          const { data, error } = await client.auth.setSession({
            access_token: params.get("access_token")!,
            refresh_token: params.get("refresh_token") ?? "",
          });
          if (error || !data.user?.invited_at) throw new Error();
          setBusy(false);
        } catch {
          router.replace("/login?error=invalid_invitation");
        }
      })();
      return;
    }
    const message = readHashAuthError();
    if (!message) {
      return;
    }

    const target = new URL("/login", window.location.origin);
    target.searchParams.set("error", message);
    router.replace(`${target.pathname}${target.search}`);
  }, [router]);

  if (!invited) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-background p-6">
      <form className="w-full max-w-sm space-y-5 rounded-2xl border bg-card p-7"
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const password = String(new FormData(event.currentTarget).get("password"));
          setBusy(true);
          try {
            const client = createClient();
            const { data } = await client.auth.getUser();
            if (!data.user?.invited_at) throw new Error();
            const result = await client.auth.updateUser({ password });
            if (result.error) {
              setError(result.error.message);
              return;
            }
            window.location.replace("/dashboard");
          } catch {
            setError("Could not finish setup. Please reopen your invitation or reset your password.");
          } finally {
            setBusy(false);
          }
        }}>
        <h1 className="text-xl font-semibold">Welcome to SharkVault</h1>
        <label className="block" htmlFor="invite-password">Choose a password</label>
        <Input id="invite-password" type="password" name="password" minLength={8}
          autoComplete="new-password" required disabled={busy} placeholder="At least 8 characters" />
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>Finish setup</Button>
      </form>
    </div>
  );
}
