import Link from "next/link";
import { FilePenLine, LockKeyhole, MailPlus, PackageOpen } from "lucide-react";
import { notFound } from "next/navigation";

import { createDraftFromVersionAction } from "@/app/actions";
import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/dates";
import {
  getFrozenVersion,
  serializeEndorsement,
  serializeSignatureRequest,
} from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function FrozenVersionPage({
  params,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
}) {
  const { letterId, versionId } = await params;
  const version = await getFrozenVersion(versionId);

  if (!version || version.letterId !== letterId) {
    notFound();
  }

  const endorsements = version.endorsements.map(serializeEndorsement);
  const requests = version.signatureRequests.map(serializeSignatureRequest);
  const activeEndorsements = endorsements.filter((endorsement) => endorsement.status === "active");
  const expiredEndorsements = endorsements.filter((endorsement) => endorsement.status === "expired");

  return (
    <>
      <PageHeader
        eyebrow="Frozen version"
        title={version.letter.title + " v" + version.versionNumber}
        description={"Immutable snapshot for " + version.letter.candidateName + ". This is the artifact supporters review."}
        status="locked"
      >
        <Button asChild variant="outline">
          <Link href={"/letters/" + version.letter.id + "/versions/" + version.id + "/requests"}>
            <MailPlus />
            Requests
          </Link>
        </Button>
        <Button asChild>
          <Link href={"/letters/" + version.letter.id + "/versions/" + version.id + "/exports"}>
            <PackageOpen />
            Export
          </Link>
        </Button>
      </PageHeader>
      <section className="grid gap-6 bg-muted/20 px-5 py-8 sm:px-8 lg:grid-cols-[0.66fr_0.34fr] lg:px-12">
        <DocumentPreview
          title={version.letter.title}
          candidateName={version.letter.candidateName}
          content={version.contentSnapshot}
          version={"v" + version.versionNumber}
          frozenAt={version.frozenAt.toISOString()}
          contentHash={version.contentHash}
          endorsements={endorsements}
          showEndorsements
        />
        <aside className="grid content-start gap-6">
          <Card className="border-foreground/20 bg-background shadow-document">
            <CardHeader>
              <div className="mb-2 flex size-11 items-center justify-center rounded-lg border bg-muted/30">
                <LockKeyhole className="size-5 text-muted-foreground" />
              </div>
              <CardTitle>Frozen status</CardTitle>
              <CardDescription>
                This version is locked. Start the next revision from this snapshot when wording needs to change.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm">
              <Meta label="Version" value={"v" + version.versionNumber} />
              <Meta label="Frozen" value={formatDateTime(version.frozenAt)} />
              <Meta label="Content hash" value={version.contentHash} mono />
              <Meta label="Active endorsements" value={String(activeEndorsements.length)} />
              <Meta label="Expired endorsements" value={String(expiredEndorsements.length)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Start next revision</CardTitle>
              <CardDescription>
                Copies this frozen content into a new editable draft. The frozen version and its endorsements are preserved.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={createDraftFromVersionAction}>
                <input type="hidden" name="letterId" value={version.letterId} />
                <input type="hidden" name="versionId" value={version.id} />
                <Button type="submit" variant="outline" className="w-full">
                  <FilePenLine />
                  Create revision from v{version.versionNumber}
                </Button>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Request status</CardTitle>
              <CardDescription>
                Request links expire separately from endorsement validity.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {requests.length ? (
                requests.map((request) => (
                  <div className="rounded-lg border bg-background p-4" key={request.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{request.email}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Link expires {request.expiresAtLabel}
                        </p>
                      </div>
                      <Badge variant={request.status === "endorsed" ? "outline" : "muted"}>
                        {request.status}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  No supporter requests have been created for this frozen version.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid gap-1 border-b pb-3 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "break-all font-mono text-xs" : "break-all"}>{value}</span>
    </div>
  );
}
