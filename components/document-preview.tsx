import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { shortHash } from "@/lib/hash";

type DocumentPreviewProps = {
  title: string;
  candidateName: string;
  content: string;
  version: string;
  frozenAt: string;
  contentHash: string;
};

export function DocumentPreview({
  title,
  candidateName,
  content,
  version,
  frozenAt,
  contentHash,
}: DocumentPreviewProps) {
  return (
    <article className="mx-auto w-full max-w-3xl rounded-lg border bg-white px-7 py-8 text-neutral-950 shadow-document sm:px-10 sm:py-12">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant="outline">{version}</Badge>
          <span className="text-xs text-neutral-500">Frozen {formatDate(frozenAt)}</span>
        </div>
        <h2 className="mt-8 font-serif text-3xl font-semibold tracking-normal">
          {title}
        </h2>
        <p className="mt-2 text-sm text-neutral-600">Candidate: {candidateName}</p>
      </header>
      <Separator className="my-8" />
      <div className="whitespace-pre-wrap text-[15px] leading-8 text-neutral-800">
        {content}
      </div>
      <Separator className="my-8" />
      <footer className="grid gap-2 text-xs leading-5 text-neutral-500 sm:grid-cols-2">
        <span>OpenLOS provenance</span>
        <span className="break-all sm:text-right">SHA-256 {shortHash(contentHash)}</span>
      </footer>
    </article>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}
