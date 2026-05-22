import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { ProvenanceBlock } from "@/components/provenance-block";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { mockEndorsements, mockLetter, provenanceFields } from "@/lib/mock-data";

export default async function ExportPreviewPage({
  params,
}: {
  params: Promise<{ versionId: string }>;
}) {
  const { versionId } = await params;
  const version = mockLetter.latestVersion;

  return (
    <>
      <PageHeader
        eyebrow="Export preview"
        title="Provenance-aware document"
        description={`Previewing version ${versionId}. Final PDF/DOCX output should preserve this metadata visibly.`}
        status="placeholder"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.64fr_0.36fr] lg:px-12">
        <div className="grid gap-6">
          <DocumentPreview
            title={mockLetter.title}
            candidateName={mockLetter.candidateName}
            content={version.contentSnapshot}
            version={`v${version.versionNumber}`}
            frozenAt={version.frozenAt}
            contentHash={version.contentHash}
          />
          <Card>
            <CardHeader>
              <CardTitle>Endorsement section</CardTitle>
              <CardDescription>
                Active and expired endorsements remain visible with status context.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {mockEndorsements.map((endorsement) => (
                <div
                  className={
                    endorsement.status === "expired"
                      ? "rounded-lg border bg-muted/20 p-4 opacity-55"
                      : "rounded-lg border bg-background p-4"
                  }
                  key={endorsement.id}
                >
                  <p className="text-sm font-medium">
                    {endorsement.fullName}, {endorsement.roleTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {endorsement.relationship}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Signed {endorsement.signedAt}. Valid until{" "}
                    {endorsement.endorsementExpiresAt}. Status: {endorsement.status}.
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <ProvenanceBlock metadata={provenanceFields} />
      </section>
    </>
  );
}
