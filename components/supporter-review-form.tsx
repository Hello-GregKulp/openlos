"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { submitEndorsementAction, type EndorsementFormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SignatureInput } from "@/components/signature-input";

const initialState: EndorsementFormState = {
  status: "idle",
  message: "",
};

export function SupporterReviewForm({
  token,
  defaultExpiration,
  minExpiration,
  maxExpiration,
}: {
  token: string;
  defaultExpiration: string;
  minExpiration: string;
  maxExpiration: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    submitEndorsementAction,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [router, state.redirectTo, state.status]);

  return (
    <form action={formAction} className="grid gap-5">
      <input type="hidden" name="token" value={token} />
      <Field label="Full name" htmlFor="fullName" error={state.errors?.fullName}>
        <Input id="fullName" name="fullName" placeholder="Your name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role or title" htmlFor="roleTitle" error={state.errors?.roleTitle}>
          <Input id="roleTitle" name="roleTitle" placeholder="Principal Engineer" />
        </Field>
        <Field
          label="Endorsement valid until"
          htmlFor="endorsementExpiresAt"
          error={state.errors?.endorsementExpiresAt}
        >
          <Input
            id="endorsementExpiresAt"
            name="endorsementExpiresAt"
            type="date"
            min={minExpiration}
            max={maxExpiration}
            defaultValue={defaultExpiration}
          />
        </Field>
      </div>
      <p className="rounded-lg border bg-muted/25 p-3 text-sm leading-6 text-muted-foreground">
        Endorsements default to 3 months from signing. You may choose any date from
        14 days to 1 year from signing.
      </p>
      <Field
        label="Relationship to candidate"
        htmlFor="relationship"
        error={state.errors?.relationship}
      >
        <Textarea
          id="relationship"
          name="relationship"
          placeholder="Describe how you know the candidate's work."
        />
      </Field>
      <Field label="Optional contact info" htmlFor="contactInfo" error={state.errors?.contactInfo}>
        <Input id="contactInfo" name="contactInfo" placeholder="Email, phone, or professional URL" />
      </Field>
      <SignatureInput />
      {state.errors?.signatureValue ? (
        <p className="text-sm text-destructive">{state.errors.signatureValue}</p>
      ) : null}
      <div className="grid gap-3">
        <Button type="submit" disabled={pending}>
          <CheckCircle2 />
          {pending ? "Submitting..." : "Submit endorsement"}
        </Button>
        <p
          className={
            state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
          aria-live="polite"
        >
          {state.message || "Your endorsement is stored in the candidate's local OpenLOS instance."}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
