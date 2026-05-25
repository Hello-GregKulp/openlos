import Link from "next/link";
import { ExternalLink, Link2, MailCheck } from "lucide-react";
import { notFound } from "next/navigation";

import { AssetManagementNotice } from "@/components/asset-management-notice";
import { SignatureRequestDeleteDialog } from "@/components/local-asset-delete-dialog";
import { PageHeader } from "@/components/page-header";
import { EndorsementRequestForm } from "@/components/request-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAppBaseUrl, getSmtpStatus } from "@/lib/config";
import { getFrozenVersion, serializeSignatureRequest } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function RequestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ letterId: string; versionId: string }>;
  searchParams?: Promise<{ assetDeleted?: string; assetDeleteError?: string }>;
}) {
  const { letterId, versionId } = await params;
  const query = searchParams ? await searchParams : {};
  const version = await getFrozenVersion(versionId);

  if (!version || version.letterId !== letterId) {
    notFound();
  }

  const smtp = await getSmtpStatus();
  const appBaseUrl = await getAppBaseUrl();
  const requests = version.signatureRequests.map(serializeSignatureRequest);

  return (
    <>
      <PageHeader
        eyebrow="Requests"
        title="Supporter requests"
        description={"Requests point to " + version.letter.title + " v" + version.versionNumber + ", not to the editable draft."}
        status="frozen version"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.42fr_0.58fr] lg:px-12">
        <div className="grid content-start gap-6">
          <AssetManagementNotice
            deleted={query.assetDeleted}
            error={query.assetDeleteError}
          />
          <Card>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-lg border bg-muted/35">
                {smtp.configured ? <MailCheck className="size-5" /> : <Link2 className="size-5" />}
              </div>
              <CardTitle>{smtp.configured ? "Email supporter" : "Generate request link"}</CardTitle>
              <CardDescription>{smtp.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <EndorsementRequestForm
                letterId={version.letterId}
                versionId={version.id}
                smtpConfigured={smtp.configured}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>APP_BASE_URL</CardTitle>
              <CardDescription>
                Request links use this base URL: {appBaseUrl}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm leading-6 text-muted-foreground">
              <p>localhost links only work on the same machine.</p>
              <p>LAN links may work for supporters on the same network.</p>
              <p>Tunnel or domain links allow external supporters to reach this running OpenLOS instance.</p>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Request status</CardTitle>
            <CardDescription>
              Request expiration controls link validity. Endorsement expiration is chosen by the supporter when signing.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {requests.length ? (
              requests.map((request) => (
                <div
                  className="flex flex-col gap-4 rounded-lg border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  key={request.id}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{request.email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Created {request.sentAtLabel} | Request link expires {request.expiresAtLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={request.status === "endorsed" ? "outline" : "muted"}>
                      {request.status}
                    </Badge>
                    <Button asChild variant="outline" size="sm">
                      <Link href={"/sign/" + request.token}>
                        Review link
                        <ExternalLink />
                      </Link>
                    </Button>
                    <SignatureRequestDeleteDialog
                      requestId={request.id}
                      hasEndorsement={request.hasEndorsement}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-lg border bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
                No requests yet. Create one from the frozen version above.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
