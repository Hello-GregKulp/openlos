import Link from "next/link";
import { MailPlus, PackageOpen } from "lucide-react";

import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { mockEndorsements, mockLetter } from "@/lib/mock-data";

export default async function FrozenVersionPage({
  params,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
}) {
  const { letterId, versionId } = await params;
  const version = mockLetter.latestVersion;

  return (
    <>
      <PageHeader
        eyebrow="Frozen letter"
        title={`${mockLetter.title} v${version.versionNumber}`}
        description={`Immutable snapshot for ${mockLetter.candidateName}. Letter id ${letterId}, version id ${versionId}.`}
        status="immutable"
      >
        <Button asChild variant="outline">
          <Link href={`/letters/${mockLetter.id}/versions/${version.id}/signers`}>
            <MailPlus />
            Request endorsements
          </Link>
        </Button>
        <Button asChild>
          <Link href={`/exports/${version.id}`}>
            <PackageOpen />
            Export
          </Link>
        </Button>
      </PageHeader>
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.68fr_0.32fr] lg:px-12">
        <DocumentPreview
          title={mockLetter.title}
          candidateName={mockLetter.candidateName}
          content={version.contentSnapshot}
          version={`v${version.versionNumber}`}
          frozenAt={version.frozenAt}
          contentHash={version.contentHash}
        />
        <aside className="grid gap-6 content-start">
          <Card>
            <CardHeader>
              <CardTitle>Version metadata</CardTitle>
              <CardDescription>Recorded when the draft was frozen.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <Meta label="Version" value={`v${version.versionNumber}`} />
              <Meta label="Frozen" value={version.frozenAt} />
              <Meta label="Content hash" value={version.contentHash} mono />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Endorsements</CardTitle>
              <CardDescription>Expired endorsements remain visible as expired.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {mockEndorsements.map((endorsement) => (
                <div
                  key={endorsement.id}
                  className={
                    endorsement.status === "expired"
                      ? "rounded-lg border bg-muted/20 p-4 opacity-55"
                      : "rounded-lg border bg-background p-4"
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{endorsement.fullName}</p>
                      <p className="text-sm text-muted-foreground">{endorsement.roleTitle}</p>
                    </div>
                    <Badge variant={endorsement.status === "active" ? "outline" : "muted"}>
                      {endorsement.status}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {endorsement.relationship}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid gap-1">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "break-all font-mono text-xs" : "break-all"}>{value}</span>
    </div>
  );
}
