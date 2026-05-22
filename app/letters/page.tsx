import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { mockLetter } from "@/lib/mock-data";

export default function LettersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Letter projects"
        title="Letters"
        description="A letter project contains an editable draft and one or more immutable frozen versions."
      >
        <Button asChild>
          <Link href="/letters/new">
            <FileText />
            New letter
          </Link>
        </Button>
      </PageHeader>
      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <CardTitle>{mockLetter.title}</CardTitle>
                <CardDescription>{mockLetter.candidateName}</CardDescription>
              </div>
              <Badge variant="outline">{mockLetter.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/25 p-4">
              <div className="text-sm text-muted-foreground">
                Latest frozen version v{mockLetter.latestVersion.versionNumber}
              </div>
              <Button asChild variant="outline">
                <Link href={`/letters/${mockLetter.id}`}>
                  Open
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
