import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSignatureRequestByToken } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function SubmittedPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const request = await getSignatureRequestByToken(token);

  if (!request) {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow="Submitted"
        title="Endorsement received"
        description="The endorsement has been recorded in the candidate's local OpenLOS database."
        status="complete"
      />
      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <Card className="max-w-2xl">
          <CardHeader>
            <CheckCircle2 className="mb-3 size-8 text-muted-foreground" />
            <CardTitle>Thank you for reviewing the frozen version.</CardTitle>
            <CardDescription>
              Your endorsement is tied to {request.letterVersion.letter.title} v{request.letterVersion.versionNumber}. The candidate will see its active or expired status in OpenLOS exports.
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
