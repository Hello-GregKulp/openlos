"use client";

import { useActionState } from "react";
import { Link2, MailPlus } from "lucide-react";

import { createSignatureRequestAction, type RequestFormState } from "@/app/actions";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const initialState: RequestFormState = {
  status: "idle",
  message: "",
};

export function EndorsementRequestForm({
  letterId,
  versionId,
  smtpConfigured,
}: {
  letterId: string;
  versionId: string;
  smtpConfigured: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    createSignatureRequestAction,
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="letterId" value={letterId} />
      <input type="hidden" name="versionId" value={versionId} />
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="email">
          Supporter email
        </label>
        <Input id="email" name="email" type="email" placeholder="name@example.com" />
        {state.errors?.email ? (
          <p className="text-sm text-destructive">{state.errors.email}</p>
        ) : null}
      </div>
      <div className="rounded-lg border bg-muted/25 p-3 text-sm leading-6 text-muted-foreground">
        Request links automatically expire after 3 months. Supporters choose the
        endorsement expiration when they sign.
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="message">
          Optional note
        </label>
        <Textarea
          id="message"
          name="message"
          placeholder="I am not asking you to write a letter from scratch. Please review this frozen version and endorse it only if it matches your experience."
        />
      </div>
      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={pending}>
          {smtpConfigured ? <MailPlus /> : <Link2 />}
          {pending
            ? smtpConfigured
              ? "Emailing..."
              : "Generating..."
            : smtpConfigured
              ? "Email supporter now"
              : "Generate request link"}
        </Button>
        <p
          className={
            state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
          aria-live="polite"
        >
          {state.message ||
            (smtpConfigured
              ? "SMTP is configured. OpenLOS can send endorsement emails."
              : "SMTP is not configured. Generate a link and send it manually.")}
        </p>
        {state.requestUrl ? (
          <div className="grid gap-2 rounded-lg border bg-background p-3">
            <p className="break-all font-mono text-xs text-muted-foreground">
              {state.requestUrl}
            </p>
            <CopyButton value={state.requestUrl} />
          </div>
        ) : null}
      </div>
    </form>
  );
}
