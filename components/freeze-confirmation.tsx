"use client";

import { Archive, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function FreezeConfirmation() {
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
          <DialogTitle>Freeze this letter version</DialogTitle>
          <DialogDescription>
            Freezing records the exact content, timestamp, version number, and content hash.
            Endorsements can only attach to frozen versions.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border bg-muted/35 p-4 text-sm leading-6">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <ShieldCheck className="size-4" />
            Immutable version rule
          </div>
          After this point, edits must create a new version. Pending signer links remain
          tied to the original frozen content.
        </div>
        <DialogFooter>
          <Button variant="outline">Keep editing</Button>
          <Button>Confirm freeze</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
