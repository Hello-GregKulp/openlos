import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SubmittedPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <>
      <PageHeader
        eyebrow="Submitted"
        title="Endorsement received"
        description={`The endorsement for token ${token} has been recorded in the local UI flow placeholder.`}
        status="complete"
      />
      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <Card className="max-w-2xl">
          <CardHeader>
            <CheckCircle2 className="mb-3 size-8 text-muted-foreground" />
            <CardTitle>Thank you for reviewing the frozen letter.</CardTitle>
            <CardDescription>
              The candidate will see this endorsement attached to the exact version you
              reviewed. Expiration and status should remain visible in exports.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/">Return home</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
