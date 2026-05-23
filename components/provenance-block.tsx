import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ProvenanceMetadata } from "@/lib/export/types";

export function ProvenanceBlock({ metadata }: { metadata: ProvenanceMetadata }) {
  const rows = [
    ["Project", metadata.projectName],
    ["Source URL", metadata.sourceUrl],
    ["GitHub", metadata.githubUrl],
    ["License", metadata.license],
    ["Copyright", metadata.copyright],
    ["Letter ID", metadata.letterId],
    ["Version ID", metadata.versionId],
    ["Letter version", metadata.letterVersion],
    ["Frozen", metadata.frozenTimestamp],
    ["Content hash", metadata.contentHash],
    ["Generated", metadata.generationTimestamp],
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Provenance</CardTitle>
            <CardDescription>Export footer metadata carried with the artifact.</CardDescription>
          </div>
          <Badge variant="outline">visible</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-3 text-sm">
          {rows.map(([label, value]) => (
            <div className="grid gap-1 sm:grid-cols-[150px_1fr]" key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="break-all font-mono text-xs leading-5 text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
