"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/logo";
import { LinkButton } from "@/components/shared/link-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "@/lib/validations/auth";
import { navigateAfterAuth } from "@/lib/auth/redirect";

const actionStyle = "btn-brand glow-btn h-12 w-full gap-3 rounded-xl font-semibold";

export function RecoveryForm({ reset = false, expired = false }: { reset?: boolean; expired?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const emailForm = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const resetForm = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  async function sendLink(data: ForgotPasswordInput) {
    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error();
      setSent(true);
    } catch {
      setFormError("Could not send a link. Wait a minute and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function submitNewPassword(data: ResetPasswordInput) {
    setLoading(true);
    setFormError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (error) {
        const message = error.message ?? "Could not reset password";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Password updated");
      navigateAfterAuth("/dashboard");
    } catch {
      toast.error("Could not reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <Logo className="justify-center" />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            Reset your password
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {reset ? "Choose a new password" : sent
              ? "If the email matches your account, open the reset link in this browser."
              : expired ? "This link expired or was opened in another browser. Request a new link."
              : "Enter your email to get a reset link."}
          </p>
        </div>

        {sent ? <Button className={actionStyle} onClick={() => setSent(false)}>Try again <ArrowRight aria-hidden="true" /></Button> : !reset ? (
          <form
            onSubmit={emailForm.handleSubmit(sendLink)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...emailForm.register("email")}
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            {formError && (
              <p className="text-xs text-destructive">{formError}</p>
            )}

            <Button type="submit" className={actionStyle} disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Send reset link
              {!loading && <ArrowRight aria-hidden="true" />}
            </Button>
          </form>
        ) : (
          <form onSubmit={resetForm.handleSubmit(submitNewPassword)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">New password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    {...resetForm.register("password")}
                  />
                  {resetForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {resetForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    {...resetForm.register("confirmPassword")}
                  />
                  {resetForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {resetForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>


            {formError && (
              <p className="text-xs text-destructive">{formError}</p>
            )}

            <Button type="submit" className={actionStyle} disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Set new password
              {!loading && <ArrowRight aria-hidden="true" />}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          <LinkButton href="/login" variant="ghost" className="w-full">
            <ArrowLeft className="mr-2 size-4" />
            Back to login
          </LinkButton>
        </p>
      </motion.div>
    </div>
  );
}
