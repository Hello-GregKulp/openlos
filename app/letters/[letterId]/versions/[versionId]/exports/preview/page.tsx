import { notFound } from "next/navigation";

import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { ProvenanceBlock } from "@/components/provenance-block";
import { getExportInput } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function ExportPreviewPage({
  params,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
}) {
  const { letterId, versionId } = await params;
  const artifact = await getExportInput(versionId);

  if (!artifact || artifact.letterId !== letterId) {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow="Export preview"
        title={artifact.title + " v" + artifact.versionNumber}
        description="This preview shows the exact frozen content, endorsement states, and provenance exports carry."
        status="real data"
      />
      <section className="grid gap-8 bg-muted/20 px-5 py-8 sm:px-8 lg:px-12">
        <DocumentPreview
          title={artifact.title}
          candidateName={artifact.candidateName}
          content={artifact.content}
          version={"v" + artifact.versionNumber}
          frozenAt={artifact.frozenAt}
          contentHash={artifact.contentHash}
          endorsements={artifact.endorsements}
          provenance={artifact.provenance}
          showEndorsements
        />
        <div className="mx-auto w-full max-w-[8.5in]">
          <ProvenanceBlock metadata={artifact.provenance} />
        </div>
      </section>
    </>
  );
}
