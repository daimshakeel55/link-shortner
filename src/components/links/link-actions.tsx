"use client";

import { useState } from "react";
import { ExternalLink, Pencil, QrCode, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CopyButton } from "@/components/shared/copy-button";
import { LinkButton } from "@/components/shared/link-button";
import { Button } from "@/components/ui/button";
import { useDeleteLink } from "@/hooks/use-links";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
  id: string;
  shortUrl: string;
  destination?: string;
  onQr?: () => void;
}

export function LinkActions({ id, shortUrl, destination, onQr }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const size = "size-10 sm:size-9";
  const url = destination && /^https?:\/\//i.test(destination) ? destination : shortUrl;
  const deleteLink = useDeleteLink();

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteLink.mutateAsync(deleteId);
      toast.success("Link deleted");
      setDeleteId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete");
    }
  }

  return (
    <div role="group" aria-label={shortUrl} className="flex shrink-0 items-center text-muted-foreground">
      <span title="Copy short link"><CopyButton value={shortUrl} className={size} /></span>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open destination" title="Open destination"
        className="inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent hover:text-foreground sm:size-9">
        <ExternalLink className="size-4" />
      </a>
      <LinkButton href={`/dashboard/links/${id}`} prefetch={false} variant="ghost" size="icon" className={size} title="Edit link" aria-label="Edit link">
        <Pencil className="size-4" />
      </LinkButton>
      {onQr && <Button variant="ghost" size="icon" className={size} title="QR code" aria-label="QR code" onClick={onQr}>
        <QrCode className="size-4" />
      </Button>}
      <Button variant="ghost" size="icon" className={size + " hover:text-destructive"} title="Delete link" aria-label="Delete link" disabled={deleteLink.isPending} onClick={() => setDeleteId(id)}>
        <Trash2 className="size-4" />
      </Button>
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link?</AlertDialogTitle>
            <AlertDialogDescription className="break-all">
              This action cannot be undone. {shortUrl} will stop working
              immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
