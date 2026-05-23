import Link from "next/link";
import { Eye, FileArchive, FileText, Printer } from "lucide-react";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/dates";
import { getExportInput } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function ExportOptionsPage({
  params,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
}) {
  const { letterId, versionId } = await params;
  const artifact = await getExportInput(versionId);

  if (!artifact || artifact.letterId !== letterId) {
    notFound();
  }

  const activeCount = artifact.endorsements.filter((endorsement) => endorsement.status === "active").length;
  const basePath = "/letters/" + letterId + "/versions/" + versionId + "/exports";

  return (
    <>
      <PageHeader
        eyebrow="Export"
        title={artifact.title + " v" + artifact.versionNumber}
        description="Export this specific frozen version as a formal Letter of Support with endorsements and provenance."
        status={activeCount + " active endorsements"}
      >
        <Button asChild variant="outline">
          <Link href={basePath + "/preview"}>
            <Eye />
            Preview
          </Link>
        </Button>
      </PageHeader>
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.45fr_0.55fr] lg:px-12">
        <Card>
          <CardHeader>
            <CardTitle>Export target</CardTitle>
            <CardDescription>
              This is the version-specific artifact OpenLOS will export.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm">
            <Meta label="Letter title" value={artifact.title} />
            <Meta label="Candidate name" value={artifact.candidateName} />
            <Meta label="Frozen Version" value={"v" + artifact.versionNumber} />
            <Meta label="Frozen timestamp" value={formatDateTime(artifact.frozenAt)} />
            <Meta label="Endorsement count" value={String(artifact.endorsements.length)} />
            <Meta label="Export provenance" value={artifact.provenance.versionId} mono />
            <Meta label="Content hash" value={artifact.contentHash} mono />
            <Meta label="Export status" value="DOCX ready; printable PDF view available" />
            <Meta label="Artifact layout" value="Letter page followed by endorsement table pages" />
          </CardContent>
        </Card>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg border bg-muted/35">
                <FileText className="size-5" />
              </div>
              <CardTitle>DOCX</CardTitle>
              <CardDescription>
                Downloads a real .docx file generated with the existing docx dependency.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href={basePath + "/docx"}>Download DOCX</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg border bg-muted/35">
                <FileArchive className="size-5" />
              </div>
              <CardTitle>PDF</CardTitle>
              <CardDescription>
                Direct PDF download is not enabled in this build. Open the printable view and use the browser&apos;s Save as PDF.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href={basePath + "/print"}>
                  <Printer />
                  Open printable PDF view
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Included in exports</CardTitle>
                  <CardDescription>
                    Formal letter page, endorsement table pages, signature images, endorsement states, and provenance.
                  </CardDescription>
                </div>
                <Badge variant="outline">frozen</Badge>
              </div>
            </CardHeader>
          </Card>
        </div>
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
