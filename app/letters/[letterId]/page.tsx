import Link from "next/link";
import { Archive, FileText, MailPlus, PackageOpen } from "lucide-react";
import { notFound } from "next/navigation";

import { AssetManagementNotice } from "@/components/asset-management-notice";
import { DraftForm } from "@/components/draft-form";
import { FreezeConfirmation } from "@/components/freeze-confirmation";
import {
  DraftDeleteDialog,
  FrozenVersionDeleteDialog,
  LetterDeleteDialog,
} from "@/components/local-asset-delete-dialog";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/dates";
import { getLetterWorkspace } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function LetterDraftPage({
  params,
  searchParams,
}: {
  params: Promise<{ letterId: string }>;
  searchParams?: Promise<{
    saved?: string;
    freezeError?: string;
    revisionFrom?: string;
    assetDeleted?: string;
    assetDeleteError?: string;
  }>;
}) {
  const { letterId } = await params;
  const query = searchParams ? await searchParams : {};
  const letter = await getLetterWorkspace(letterId);

  if (!letter) {
    notFound();
  }

  const sourceVersion = letter.draft?.sourceVersion;

  return (
    <>
      <PageHeader
        eyebrow="Letter workspace"
        title={letter.title}
        description={letter.candidateName + " - active draft and frozen version history."}
        status={letter.draft ? "editable draft" : "no draft"}
      >
        <FreezeConfirmation letterId={letter.id} />
        <LetterDeleteDialog letterId={letter.id} />
      </PageHeader>
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,0.66fr)_minmax(320px,0.34fr)] lg:px-12">
        <div className="grid content-start gap-6">
          <AssetManagementNotice
            deleted={query.assetDeleted}
            error={query.assetDeleteError}
          />
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Current draft</CardTitle>
                  <CardDescription>
                    {letter.draft
                      ? "Editable saved draft for this letter."
                      : "No editable draft exists yet."}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={letter.draft ? "outline" : "muted"}>
                    {query.saved ? "saved" : letter.draft ? "saved draft" : "empty"}
                  </Badge>
                  {letter.draft ? <DraftDeleteDialog letterId={letter.id} /> : null}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {query.saved ? (
                <p className="mb-4 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                  Draft saved to local SQLite for this letter.
                </p>
              ) : null}
              {query.revisionFrom ? (
                <p className="mb-4 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                  New draft created from Frozen Version {query.revisionFrom}. Frozen versions remain immutable and retain their endorsements independently.
                </p>
              ) : null}
              {sourceVersion ? (
                <p className="mb-4 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                  This draft was created from Frozen Version v{sourceVersion.versionNumber}. Frozen versions remain immutable and retain their endorsements independently.
                </p>
              ) : null}
              {query.freezeError ? (
                <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                  Save non-empty draft content before freezing a version.
                </p>
              ) : null}
              <DraftForm
                letterId={letter.id}
                title={letter.title}
                candidateName={letter.candidateName}
                content={letter.draft?.content ?? ""}
              />
            </CardContent>
          </Card>
        </div>
        <aside className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Version lineage</CardTitle>
              <CardDescription>
                Letter contains one active draft and many immutable frozen versions.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <LineageStep label="Letter" value={letter.title} />
              <LineageStep
                label="Draft"
                value={letter.draft ? "editable" : "not created"}
              />
              <LineageStep
                label="Frozen versions"
                value={letter.versions.length ? String(letter.versions.length) : "none"}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Frozen versions</CardTitle>
              <CardDescription>
                Each version keeps its own endorsements, exports, timestamp, and hash.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {letter.versions.length ? (
                letter.versions.map((version) => (
                  <div className="rounded-lg border bg-background p-4" key={version.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">Frozen Version v{version.versionNumber}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDateTime(version.frozenAt)}
                        </p>
                      </div>
                      <Badge variant="muted">
                        {version._count.endorsements} endorsements
                      </Badge>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">
                      Exportable as DOCX or printable PDF view. {version._count.exports} export records.
                    </p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                      <Button asChild variant="outline" size="sm">
                        <Link href={"/letters/" + letter.id + "/versions/" + version.id}>
                          <Archive />
                          View
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={"/letters/" + letter.id + "/versions/" + version.id + "/requests"}>
                          <MailPlus />
                          Requests
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={"/letters/" + letter.id + "/versions/" + version.id + "/exports"}>
                          <PackageOpen />
                          Export
                        </Link>
                      </Button>
                      <FrozenVersionDeleteDialog
                        versionId={version.id}
                        triggerLabel="Delete locally"
                        triggerClassName="w-full"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-lg border bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
                  No frozen versions exist yet. Save the draft, then freeze v1.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}

function LineageStep({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0">
      <span className="flex items-center gap-2 text-muted-foreground">
        <FileText className="size-4" />
        {label}
      </span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}
