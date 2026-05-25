"use client";

import { Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  deleteDraftAction,
  deleteEndorsementAction,
  deleteExportRecordAction,
  deleteFrozenVersionAction,
  deleteLetterAction,
  deleteSignatureRequestAction,
} from "@/app/actions";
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
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DeleteAction = (formData: FormData) => void | Promise<void>;

type DeleteDialogProps = {
  action: DeleteAction;
  title: string;
  description: string;
  triggerLabel: string;
  confirmLabel: string;
  hiddenFields: Record<string, string>;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
};

const destructiveTriggerClass =
  "border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive";

export function LetterDeleteDialog({
  letterId,
  triggerLabel = "Delete local copy",
  triggerSize = "sm",
  triggerClassName,
}: {
  letterId: string;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteLetterAction}
      title="Delete local letter copy?"
      description="This deletes the local OpenLOS record for this letter and related versions, requests, endorsements, and export records. Previously exported or shared PDF/DOCX files are not affected."
      triggerLabel={triggerLabel}
      confirmLabel="Delete local copy"
      hiddenFields={{ letterId }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

export function DraftDeleteDialog({
  letterId,
  triggerLabel = "Delete local draft",
  triggerSize = "sm",
  triggerClassName,
}: {
  letterId: string;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteDraftAction}
      title="Delete local draft?"
      description="This deletes only the active local draft. Prior frozen versions, source versions, requests, endorsements, and export records are not deleted. Previously exported/shared documents are not affected."
      triggerLabel={triggerLabel}
      confirmLabel="Delete local draft"
      hiddenFields={{ letterId }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

export function FrozenVersionDeleteDialog({
  versionId,
  triggerLabel = "Delete frozen version locally",
  triggerSize = "sm",
  triggerClassName,
}: {
  versionId: string;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteFrozenVersionAction}
      title="Delete frozen version locally?"
      description="This deletes this frozen version from your local OpenLOS archive, including requests, endorsements, and export records attached to it. Previously exported/shared documents are not affected."
      triggerLabel={triggerLabel}
      confirmLabel="Delete frozen version locally"
      hiddenFields={{ versionId }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

export function EndorsementDeleteDialog({
  endorsementId,
  triggerLabel = "Remove endorsement",
  triggerSize = "sm",
  triggerClassName,
}: {
  endorsementId: string;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteEndorsementAction}
      title="Remove endorsement locally?"
      description="This removes this endorsement from this local OpenLOS instance. Previously exported/shared documents are not affected."
      triggerLabel={triggerLabel}
      confirmLabel="Remove endorsement"
      hiddenFields={{ endorsementId }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

export function SignatureRequestDeleteDialog({
  requestId,
  returnTo = "requests",
  hasEndorsement = false,
  triggerLabel = "Delete local request",
  triggerSize = "sm",
  triggerClassName,
}: {
  requestId: string;
  returnTo?: "requests" | "version";
  hasEndorsement?: boolean;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteSignatureRequestAction}
      title="Delete local signature request?"
      description={
        hasEndorsement
          ? "This deletes the local signature request record. The endorsement remains in this local OpenLOS instance unless you explicitly delete the endorsement, frozen version, or letter. Previously exported/shared documents are not affected."
          : "This deletes the local signature request record. It does not remove endorsements, frozen versions, letters, or previously exported/shared documents."
      }
      triggerLabel={triggerLabel}
      confirmLabel="Delete local request"
      hiddenFields={{ requestId, returnTo }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

export function ExportRecordDeleteDialog({
  exportRecordId,
  triggerLabel = "Delete export record",
  triggerSize = "sm",
  triggerClassName,
}: {
  exportRecordId: string;
  triggerLabel?: string;
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
}) {
  return (
    <DeleteDialog
      action={deleteExportRecordAction}
      title="Delete local export record?"
      description="This deletes only this local export record. Previously exported or shared PDF/DOCX files are not affected."
      triggerLabel={triggerLabel}
      confirmLabel="Delete export record"
      hiddenFields={{ exportRecordId }}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
    />
  );
}

function DeleteDialog({
  action,
  title,
  description,
  triggerLabel,
  confirmLabel,
  hiddenFields,
  triggerSize = "sm",
  triggerClassName,
}: DeleteDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={triggerSize}
          className={cn(destructiveTriggerClass, triggerClassName)}
        >
          <Trash2 />
          {triggerLabel}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action} className="grid gap-4">
          {Object.entries(hiddenFields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </AlertDialogCancel>
            <SubmitButton>{confirmLabel}</SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <AlertDialogAction type="submit" disabled={pending}>
      {pending ? "Deleting..." : children}
    </AlertDialogAction>
  );
}
