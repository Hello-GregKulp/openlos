"use client";

import { Archive, ShieldCheck } from "lucide-react";

import { freezeDraftAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function FreezeConfirmation({ letterId }: { letterId: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Archive />
          Freeze draft
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Freeze this version</DialogTitle>
          <DialogDescription>
            Freezing records the exact saved content, timestamp, version number, and
            content hash. Endorsements can only attach to frozen versions.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border bg-muted/35 p-4 text-sm leading-6">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <ShieldCheck className="size-4" />
            Immutable version rule
          </div>
          Save the draft first. After freezing, edits create a new version and any
          supporter request stays tied to this snapshot.
        </div>
        <form action={freezeDraftAction}>
          <input type="hidden" name="letterId" value={letterId} />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Keep editing
              </Button>
            </DialogClose>
            <Button type="submit">Confirm freeze</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
