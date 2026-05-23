import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { generateDocxExport } from "@/lib/export/docx";
import { getExportInput } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ letterId: string; versionId: string }> },
) {
  const { letterId, versionId } = await params;
  const artifact = await getExportInput(versionId);

  if (!artifact || artifact.letterId !== letterId) {
    return new NextResponse("Frozen version not found for this letter.", { status: 404 });
  }

  const buffer = await generateDocxExport(artifact);

  await prisma.exportRecord.create({
    data: {
      letterVersionId: versionId,
      format: "docx",
      generatedAt: new Date(),
      contentHash: artifact.contentHash,
    },
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${safeFilename(
        artifact.title,
      )}-v${artifact.versionNumber}.docx"`,
    },
  });
}

function safeFilename(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}
