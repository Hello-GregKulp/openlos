import { NextResponse } from "next/server";

import { renderExportHtml } from "@/lib/export/pdf";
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

  return new NextResponse(renderExportHtml(artifact), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
