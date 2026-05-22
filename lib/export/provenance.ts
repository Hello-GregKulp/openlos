import type { ProvenanceMetadata } from "@/lib/export/types";

export function formatProvenanceFooter(metadata: ProvenanceMetadata) {
  return [
    `${metadata.projectName} ${metadata.letterVersion}`,
    metadata.githubUrl,
    metadata.license,
    metadata.copyright,
    `Frozen: ${metadata.frozenTimestamp}`,
    `Hash: ${metadata.contentHash}`,
    `Generated: ${metadata.generationTimestamp}`,
  ].join(" | ");
}
