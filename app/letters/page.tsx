import Link from "next/link";
import { ArrowRight, FilePlus2, FileText, History } from "lucide-react";

import { AssetManagementNotice } from "@/components/asset-management-notice";
import { LetterDeleteDialog } from "@/components/local-asset-delete-dialog";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLetterBrowseItems } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function LettersPage({
  searchParams,
}: {
  searchParams?: Promise<{ assetDeleted?: string; assetDeleteError?: string }>;
}) {
  const letters = await getLetterBrowseItems();
  const query = searchParams ? await searchParams : {};

  return (
    <>
      <PageHeader
        eyebrow="Open File"
        title="Local letters"
        description="Browse saved OpenLOS files from SQLite and open one specific letter workspace."
      >
        <Button asChild>
          <Link href="/letters/new">
            <FilePlus2 />
            Create New
          </Link>
        </Button>
      </PageHeader>
      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <AssetManagementNotice
          deleted={query.assetDeleted}
          error={query.assetDeleteError}
          className="mb-4"
        />
        {letters.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {letters.map((letter) => (
              <Card className="transition-colors hover:bg-muted/20" key={letter.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate">{letter.title}</CardTitle>
                      <CardDescription className="mt-2">
                        {letter.candidateName}
                      </CardDescription>
                    </div>
                    <Badge variant={letter.hasDraft ? "outline" : "muted"}>
                      {letter.statusLabel}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid gap-3 text-sm">
                    <Meta
                      icon={<History className="size-4" />}
                      label="Latest version"
                      value={
                        letter.latestVersion
                          ? "v" + letter.latestVersion.versionNumber
                          : "None yet"
                      }
                    />
                    <Meta
                      icon={<FileText className="size-4" />}
                      label="Endorsements"
                      value={String(letter.endorsementCount)}
                    />
                    <Meta label="Updated" value={letter.updatedAtLabel} />
                  </div>
                  {letter.draftSourceVersionNumber ? (
                    <p className="rounded-md border bg-muted/25 p-3 text-xs leading-5 text-muted-foreground">
                      Draft derived from Frozen Version v{letter.draftSourceVersionNumber}.
                    </p>
                  ) : null}
                  <div className="grid gap-2">
                    <Button asChild variant="outline" className="w-full">
                      <Link href={"/letters/" + letter.id}>
                        Open letter
                        <ArrowRight />
                      </Link>
                    </Button>
                    <LetterDeleteDialog
                      letterId={letter.id}
                      triggerClassName="w-full"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No local letters</CardTitle>
              <CardDescription>
                Create a letter to start a draft and freeze versioned snapshots.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/letters/new">
                  <FilePlus2 />
                  Create New
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>
    </>
  );
}

function Meta({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}
