import { NextResponse } from "next/server";

import { getExportInput } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ versionId: string }> },
) {
  const { versionId } = await params;
  const artifact = await getExportInput(versionId);

  if (!artifact) {
    return new NextResponse("Frozen version not found.", { status: 404 });
  }

  return NextResponse.redirect(
    new URL(`/letters/${artifact.letterId}/versions/${versionId}/exports/print`, request.url),
  );
}
