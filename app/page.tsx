import Link from "next/link";
import { FilePlus2, FolderOpen } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getHomeSummary } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const summary = await getHomeSummary();

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
      <header className="grid gap-3">
        <p className="text-xs font-medium uppercase text-muted-foreground">OpenLOS</p>
        <h1 className="font-serif text-4xl font-semibold tracking-normal text-foreground sm:text-5xl">
          Open Letter of Support
        </h1>
      </header>

      <Card className="w-full shadow-document">
        <CardContent className="p-0">
          <div className="grid gap-0 sm:grid-cols-4">
            <StatusMetric label="Letters" value={String(summary.letterCount)} />
            <StatusMetric label="Active drafts" value={String(summary.activeDraftCount)} />
            <StatusMetric label="Frozen versions" value={String(summary.frozenVersionCount)} />
            <StatusMetric label="Endorsements" value={String(summary.endorsementCount)} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <PrimaryHomeCard
          href="/letters/new"
          icon={<FilePlus2 className="size-7" />}
          title="Create New"
          body="Start a new local letter file with its own draft and version history."
        />
        <PrimaryHomeCard
          href="/letters"
          icon={<FolderOpen className="size-7" />}
          title="Open File"
          body="Browse all saved letters in SQLite and open a specific workspace."
        />
      </div>
    </section>
  );
}

function StatusMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b p-5 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-lg font-medium text-foreground">{value}</span>
        <Badge variant="muted">local</Badge>
      </div>
    </div>
  );
}

function PrimaryHomeCard({
  href,
  icon,
  title,
  body,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Link href={href} className="group block">
      <Card className="min-h-[250px] transition-colors hover:bg-muted/25">
        <CardContent className="flex h-full min-h-[250px] flex-col justify-between p-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex size-14 items-center justify-center rounded-lg border bg-background text-muted-foreground">
              {icon}
            </div>
            <Separator className="w-16 transition-colors group-hover:bg-foreground" />
          </div>
          <div>
            <h2 className="font-serif text-4xl font-semibold tracking-normal text-foreground">
              {title}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">{body}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
