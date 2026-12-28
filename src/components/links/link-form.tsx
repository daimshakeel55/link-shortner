"use client";

import { LinkCreated } from "./link-created";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createLinkSchema,
  type CreateLinkInput,
} from "@/lib/validations/link";
import { useCreateLink, useUpdateLink } from "@/hooks/use-links";
import type { Link } from "@/types/database";

interface LinkFormProps {
  link?: Pick<Link, "id" | "title" | "original_url" | "is_active">;
  onClose?: () => void;
  mode?: "create" | "edit";
}

export function LinkForm({ link, onClose, mode = "create" }: LinkFormProps) {
  const router = useRouter();
  const createLink = useCreateLink();
  const updateLink = useUpdateLink();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateLinkInput>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: {
      title: link?.title ?? "",
      originalUrl: link?.original_url ?? "",
      isActive: link?.is_active ?? true,
    },
  });


  async function onSubmit(data: CreateLinkInput) {
    setLoading(true);
    try {
      if (mode === "edit" && link) {
        await updateLink.mutateAsync({ id: link.id, data });
        toast.success("Link updated");
      } else {
        await createLink.mutateAsync(data);
        return;
      }
      if (onClose) return onClose();
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={onClose ? undefined : "glow-card p-6 md:p-8"}>
      {mode === "create" && createLink.data && <LinkCreated link={createLink.data} onDone={() => {
        createLink.reset();
        if (onClose) return onClose();
        router.push("/dashboard");
        router.refresh();
      }} />}
      <form data-sequence="" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="linkTitle">Link title (optional)</Label>
          <Input id="linkTitle" className="h-12" placeholder="e.g. My latest video"
            maxLength={100} {...register("title")} />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="originalUrl">Destination URL</Label>
          <div className="relative">
            <Link2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary" />
            <Input
              id="originalUrl"
              placeholder="Paste your link here"
              className="h-12 pl-10"
              autoFocus
              {...register("originalUrl")}
            />
          </div>
          {errors.originalUrl && (
            <p className="text-xs text-destructive">{errors.originalUrl.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            type="submit"
            disabled={loading}
            className="glow-btn btn-brand h-11 w-full px-6 sm:w-28"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                {mode === "edit" ? "Save" : "Shorten"}
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
          <Button type="button" variant="outline" className="h-11 w-full px-6 sm:w-28" onClick={() => onClose ? onClose() : router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
