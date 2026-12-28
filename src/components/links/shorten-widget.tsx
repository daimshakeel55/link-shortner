"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Link2, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LinkCreated } from "./link-created";
import { useCreateLink } from "@/hooks/use-links";
import type { LinkWithShortUrl } from "@/types";

export function ShortenWidget({ focusOnEmpty = false }: { focusOnEmpty?: boolean }) {
  const urlInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [createdLink, setCreatedLink] = useState<LinkWithShortUrl | null>(null);
  const createLink = useCreateLink();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!url.trim()) {
      if (focusOnEmpty) urlInput.current?.focus();
      else toast.error("Please enter a URL");
      return;
    }

    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      const link = await createLink.mutateAsync({
        title: title.trim(),
        originalUrl: formattedUrl,
        isActive: true,
      });
      setCreatedLink(link);
      setUrl("");
      setTitle("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create link");
    }
  }

  return (
    <div data-enter="second" className="glow-card p-6 md:p-8"
    >
      <div className="pointer-events-none absolute top-0 right-0 size-64 translate-x-1/3 -translate-y-1/3 rounded-full orb-primary blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 size-48 -translate-x-1/4 translate-y-1/4 rounded-full orb-light blur-3xl" />

      <div className="relative">
        <div className="mb-6 flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, 4, -4, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
            className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-brand-light/20 ring-1 ring-primary/30"
          >
            <Sparkles className="size-5 text-primary" />
          </motion.div>
          <div>
            <h2 className="text-lg font-semibold">Shorten a link</h2>
            <p className="text-sm text-muted-foreground">
              Paste your long URL and get a short link instantly
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input aria-label="Link title" placeholder="Enter a title"
            maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)}
            className="h-12 border-primary/20 bg-background/50" />
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Link2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary" />
              <Input
                ref={urlInput}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your link here"
                className="h-12 border-primary/20 bg-background/50 pl-10 transition-all focus:border-primary/50 focus:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="glow-btn btn-brand h-12 px-8"
              disabled={createLink.isPending}
            >
              {createLink.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Shorten
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </Button>
          </div>
        </form>

        {createdLink && <LinkCreated link={createdLink} onDone={() => setCreatedLink(null)} />}
      </div>
    </div>
  );
}
