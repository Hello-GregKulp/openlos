"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";

import { saveDraftAction, type DraftFormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const initialState: DraftFormState = {
  status: "idle",
  message: "",
};

type DraftFormProps = {
  letterId?: string;
  title?: string;
  candidateName?: string;
  content?: string;
};

export function DraftForm({ letterId, title, candidateName, content }: DraftFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveDraftAction, initialState);

  useEffect(() => {
    if (!letterId && state.status === "success" && state.letterId) {
      router.push(`/letters/${state.letterId}?saved=1`);
    }
  }, [letterId, router, state.letterId, state.status]);

  return (
    <form action={formAction} className="grid gap-5">
      {letterId ? <input type="hidden" name="letterId" value={letterId} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldError label="Title" error={state.errors?.title}>
          <Input id="title" name="title" placeholder="Professional Support Letter" defaultValue={title} />
        </FieldError>
        <FieldError label="Candidate name" error={state.errors?.candidateName}>
          <Input
            id="candidateName"
            name="candidateName"
            placeholder="Candidate name"
            defaultValue={candidateName}
          />
        </FieldError>
      </div>
      <FieldError label="Draft content" error={state.errors?.content}>
        <Textarea
          id="content"
          name="content"
          className="min-h-[520px] bg-white font-serif text-base leading-8 text-neutral-900"
          placeholder="Write the reusable support statement here."
          defaultValue={content}
        />
      </FieldError>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={
            state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
          aria-live="polite"
        >
          {state.message || "Drafts are saved locally through Prisma and SQLite."}
        </p>
        <Button type="submit" disabled={pending}>
          <Save />
          {pending ? "Saving..." : "Save draft"}
        </Button>
      </div>
    </form>
  );
}

function FieldError({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium" htmlFor={labelToId(label)}>
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

function labelToId(label: string) {
  return label === "Candidate name" ? "candidateName" : label === "Draft content" ? "content" : "title";
}
