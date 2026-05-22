import Link from "next/link";
import { Eye, FileArchive, FileText } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { mockLetter } from "@/lib/mock-data";

export default async function ExportOptionsPage({
  params,
}: {
  params: Promise<{ versionId: string }>;
}) {
  const { versionId } = await params;

  return (
    <>
      <PageHeader
        eyebrow="Export"
        title="Export the endorsed artifact"
        description={`Prepare PDF or DOCX output for ${mockLetter.title}. Version id: ${versionId}.`}
        status="preview available"
      >
        <Button asChild>
          <Link href={`/exports/${versionId}/preview`}>
            <Eye />
            Preview
          </Link>
        </Button>
      </PageHeader>
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-3 lg:px-12">
        <ExportCard
          icon={<FileArchive className="size-5" />}
          title="PDF"
          description="Structured boundary for Playwright rendering. The first pass returns a placeholder artifact."
        />
        <ExportCard
          icon={<FileText className="size-5" />}
          title="DOCX"
          description="Structured boundary for docx generation with provenance footer support."
        />
        <Card>
          <CardHeader>
            <CardTitle>Metadata included</CardTitle>
            <CardDescription>
              Project name, GitHub placeholder, Apache-2.0 license, copyright,
              version, frozen timestamp, content hash, and generation timestamp.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </>
  );
}

function ExportCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg border bg-muted/35">
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" className="w-full" type="button">
          Generate {title}
        </Button>
      </CardContent>
    </Card>
  );
}
