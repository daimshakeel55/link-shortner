"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Link2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { LinkWithShortUrl } from "@/types";

export function LinkCreated({ link, onDone }: { link: LinkWithShortUrl; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopied(true);
    } catch {
      toast.error("Select the short URL and copy it manually.");
    }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onDone(); }}>
      <DialogContent showCloseButton={false} className="min-w-0 gap-5 rounded-3xl border border-blue-400/20 bg-card p-6 text-center sm:max-w-lg">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-blue-500/15 text-blue-400 ring-1 ring-blue-400/35 shadow-[0_6px_32px_#2563eb35]">
          <Link2 size={30} />
        </div>
        <div className="min-w-0 space-y-1">
          <DialogTitle className="text-xl font-semibold">Link created</DialogTitle>
          <DialogDescription className="break-words [overflow-wrap:anywhere]">
            <strong className="text-foreground">{link.title || "Your link"}</strong> is ready to share.
          </DialogDescription>
        </div>
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background/60 px-4 py-3 text-left">
          <LockKeyhole className="size-4 shrink-0 text-blue-400" />
          <span className="select-all font-mono text-sm break-all">{link.shortUrl}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" className="h-11 rounded-full" onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy link"}
          </Button>
          <a href={link.shortUrl} target="_blank" rel="noopener noreferrer" className="btn-brand glow-btn flex h-11 items-center justify-center gap-2 rounded-full font-semibold">
            <ExternalLink size={16} /> Open link
          </a>
        </div>
        <Button type="button" variant="ghost" className="mx-auto text-muted-foreground" onClick={onDone}>Done</Button>
      </DialogContent>
    </Dialog>
  );
}
