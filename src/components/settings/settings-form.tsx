"use client";

import { useDashboardProfile } from "@/components/dashboard/dashboard-profile";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Save, Shield, UserRound, Settings2, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  profileSchema,
  passwordChangeSchema,
  type ProfileInput,
  type PasswordChangeInput,
} from "@/lib/validations/settings";

export function SettingsContent() {
  const router = useRouter();
  const [section, setSection] = useState("Profile");
  const [picture, setPicture] = useState<string | null>();
  const [processing, setProcessing] = useState(false);
  const { fullName, email, avatarUrl, bio } = useDashboardProfile();
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName, email, bio },
  });

  const passwordForm = useForm<PasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
  });

  async function choosePhoto(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2097152) {
      toast.error("Choose a PNG, JPG or WebP up to 2 MB.");
      return;
    }
    setProcessing(true);
    try {
      const image = await createImageBitmap(file);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error();
        const side = Math.min(image.width, image.height);
        ctx.drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0, 0, 128, 128);
        setPicture(canvas.toDataURL("image/webp", .9));
      } finally { image.close(); }
    } catch { toast.error("Couldn’t read that picture. Try another file."); }
    finally { setProcessing(false); }
  }

  async function onProfileSubmit(data: ProfileInput) {
    setSaving(true);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...data, picture}),
      });

      const result = (await res.json()) as { error?: string };

      if (!res.ok) {
        toast.error(result.error ?? "Failed to update profile");
      } else {
        toast.success("Profile updated");
        router.refresh();
      }
    } catch {
      toast.error("Could not confirm the profile update. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onPasswordSubmit(data: PasswordChangeInput) {
    setPasswordSaving(true);

    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = (await res.json()) as { error?: string };

      if (!res.ok) {
        toast.error(result.error ?? "Failed to update password");
        return;
      }

      toast.success("Password updated");
      passwordForm.reset();
    } catch {
      toast.error("Failed to update password");
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);

    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      const result = (await res.json()) as { error?: string };

      if (!res.ok) {
        toast.error(result.error ?? "Failed to delete account");
        setDeleting(false);
        return;
      }

      toast.success("Account deleted");
      window.location.href = "/";
    } catch {
      toast.error("Failed to delete account");
      setDeleting(false);
    }
  }

  const initials = profileForm
    .watch("fullName")
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <DashboardHeader
        title="Settings"
        description="Manage your account and preferences"
      />

      <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-8">
      <nav aria-label="Settings sections" className="mb-5 flex w-fit max-w-full flex-wrap justify-center gap-0.5 rounded-3xl border border-border bg-card/60 p-1 sm:rounded-full">
        {[
          {name:"Profile", Icon: UserRound},
          {name:"Security", Icon: Shield},
          {name:"Account", Icon: Settings2},
        ].map(({name, Icon}) => (
          <button type="button" key={name} aria-pressed={section === name} onClick={() => setSection(name)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-primary aria-pressed:bg-white/10 aria-pressed:text-foreground sm:px-5 sm:text-sm">
            <Icon size={16} className={section === name ? "text-blue-400" : ""} />{name}
          </button>
        ))}
      </nav>
        <div hidden={section !== "Profile"}>
          <section className="rounded-2xl border border-border/70 bg-card/50 p-5 sm:p-6">
            <h2 className="text-sm font-semibold">Personal information</h2>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="mt-6 space-y-5">
              <div className="flex items-center gap-4">
                <Avatar className="size-16 border border-border">
                  <AvatarImage src={(picture === undefined ? avatarUrl : picture) ?? undefined} />
                  <AvatarFallback className="bg-primary/10 text-xl font-semibold text-white">{initials || email[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{profileForm.watch("fullName")}</p>
                  <p className="truncate text-xs text-muted-foreground">{email}</p>
                  <div className="my-2 flex flex-wrap items-center gap-3">
                    <label className="cursor-pointer rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-primary/10 focus-within:ring-2 focus-within:ring-primary">
                      {processing ? "Preparing…" : "Upload picture"}
                      <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={processing || saving}
                        onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void choosePhoto(file); }} />
                    </label>
                    {(picture === undefined ? avatarUrl : picture) && <button type="button" disabled={saving || processing} className="text-xs text-muted-foreground hover:text-white" onClick={() => setPicture(null)}>Remove</button>}
                  </div>
                  <p className="text-xs text-muted-foreground">PNG, JPG or WebP, up to 2 MB.</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Display name</Label>
                  <Input className="h-11 rounded-xl bg-white/5" id="fullName" {...profileForm.register("fullName")} />
                  <p role="alert" className="text-xs text-red-400">{profileForm.formState.errors.fullName?.message}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input className="h-11 rounded-xl bg-white/5" id="email" value={email} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio <span className="text-muted-foreground">(optional)</span></Label>
                <textarea id="bio" maxLength={200} rows={3} {...profileForm.register("bio")}
                  placeholder="A little about you or what you share"
                  className="block w-full resize-y rounded-xl border border-border bg-white/5 p-3 text-sm outline-none focus:ring-2 focus:ring-primary" />
                <p className="text-xs text-muted-foreground">Visible only in your settings.</p>
              </div>
              <Button type="submit" className="btn-brand h-11 rounded-full px-5" disabled={saving || processing}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save changes
              </Button>
            </form>
          </section>
        </div>
        <div hidden={section !== "Security"} className="max-w-3xl">
        <Card className="glow-card border-0">
          <CardHeader>
            <CardTitle className="text-base">Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  {...passwordForm.register("currentPassword")}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("newPassword")}
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  {...passwordForm.register("confirmPassword")}
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>
              <Button type="submit" size="lg" className="glow-btn btn-brand h-12 px-8" disabled={passwordSaving}>
                {passwordSaving && (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                )}
                Update password
                {!passwordSaving && <ArrowRight aria-hidden="true" className="ml-2 size-4" />}
              </Button>
            </form>
          </CardContent>
        </Card>

        </div>
        <div hidden={section !== "Account"} className="max-w-3xl">

        <Card className="glow-card border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Permanently delete your account and all associated data.
            </p>
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button variant="destructive" className="mt-4">
                    <Trash2 className="mr-2 size-4" />
                    Delete account
                  </Button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your account, all links, and
                    analytics data. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(e) => {
                      e.preventDefault();
                      void handleDeleteAccount();
                    }}
                    disabled={deleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleting && (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    )}
                    Delete account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
        </div>
      </div>
    </>
  );
}
