import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EndorsementRequestForm } from "@/components/request-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { mockLetter, mockSignatureRequests } from "@/lib/mock-data";

export default async function SignersPage({
  params,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
}) {
  const { letterId, versionId } = await params;

  return (
    <>
      <PageHeader
        eyebrow="Endorsement requests"
        title="Send signer links"
        description={`Requests point to an exact frozen version. Letter id ${letterId}, version id ${versionId}.`}
        status="tokenized"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.42fr_0.58fr] lg:px-12">
        <Card>
          <CardHeader>
            <CardTitle>Email invitation</CardTitle>
            <CardDescription>
              Local development uses a logging transport unless SMTP variables are set.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EndorsementRequestForm />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Signer status</CardTitle>
            <CardDescription>{mockLetter.title} v1 request activity.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {mockSignatureRequests.map((request) => (
              <div
                className="flex flex-col gap-4 rounded-lg border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                key={request.id}
              >
                <div>
                  <p className="text-sm font-medium">{request.email}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sent {request.sentAt} | Expires {request.expiresAt ?? "none"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={request.status === "endorsed" ? "outline" : "muted"}>
                    {request.status}
                  </Badge>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/sign/${request.token}`}>
                      Review link
                      <ExternalLink />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
