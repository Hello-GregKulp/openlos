import { notFound, redirect } from "next/navigation";

import { getExportInput } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function ExportPreviewRedirectPage({
  params,
}: {
  params: Promise<{ versionId: string }>;
}) {
  const { versionId } = await params;
  const artifact = await getExportInput(versionId);

  if (!artifact) {
    notFound();
  }

  redirect(`/letters/${artifact.letterId}/versions/${versionId}/exports/preview`);
}
