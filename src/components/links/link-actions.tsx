"use client";

import { useState } from "react";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CopyButton } from "@/components/shared/copy-button";
import { LinkForm } from "./link-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  destination: string;
  title: string | null;
  active: boolean;
}

export function LinkActions({ title, id, shortUrl, destination, active }: Props) {
  const [editing, setEditing] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const size = "size-10";
  const url = destination && /^https?:\/\//i.test(destination) ? destination : shortUrl;
  const deleteLink = useDeleteLink();

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteLink.mutateAsync(deleteId);
      toast.success("Link deleted", { className: "link-notice link-removed" });
      setDeleteId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete");
    }
  }

  return (
    <div role="group" aria-label={shortUrl} className="flex shrink-0 items-center text-muted-foreground">
      <span title="Copy short link"><CopyButton value={shortUrl} className={size} /></span>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open destination" title="Open destination"
        className="inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent hover:text-foreground">
        <ExternalLink className="size-4" />
      </a>
      <Button onClick={() => setEditing(true)} variant="ghost" size="icon" className={size} title="Edit link" aria-label="Edit link">
        <Pencil className="size-4" />
      </Button>
      {editing && (
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader><DialogTitle>Edit link</DialogTitle></DialogHeader>
            <LinkForm mode="edit" link={{ title, id, original_url: destination, is_active: active }}
              onClose={() => setEditing(false)} />
          </DialogContent>
        </Dialog>
      )}
      <Button variant="ghost" size="icon" className={size + " hover:text-destructive"} title="Delete link" aria-label="Delete link" disabled={deleteLink.isPending} onClick={() => setDeleteId(id)}>
        <Trash2 className="size-4" />
      </Button>
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          className="link-result bg-transparent p-0 ring-0"
          onPointerMove={(event) => {
            if (event.pointerType === "touch") return;
            const panel = event.currentTarget;
            const box = panel.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width;
            const y = (event.clientY - box.top) / box.height;
            panel.style.setProperty("--hot-x", x * 100 + "%");
            panel.style.setProperty("--hot-y", y * 100 + "%");
            panel.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
            panel.style.setProperty("--yaw", (x - 0.5) * 7 + "deg");
          }}
        >
          <div className="link-result-panel relative grid min-w-0 gap-4 rounded-xl border border-transparent bg-popover p-4 ring-1 ring-foreground/10">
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
                className="bg-red-600 text-white shadow-[0_0_16px_#ef444480] transition-[background-color,box-shadow] hover:bg-red-500 hover:shadow-[0_0_24px_#ef4444bf] focus-visible:ring-red-400"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
