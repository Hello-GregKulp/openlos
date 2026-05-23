import { AlertCircle, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";

import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { SupporterReviewForm } from "@/components/supporter-review-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateInput, formatDateTime, getEndorsementExpirationBounds } from "@/lib/dates";
import { getSignatureRequestByToken } from "@/lib/openlos-data";

export const dynamic = "force-dynamic";

export default async function SupporterReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const request = await getSignatureRequestByToken(token);

  if (!request) {
    notFound();
  }

  const version = request.letterVersion;
  const now = new Date();
  const expired = request.expiresAt ? request.expiresAt.getTime() < now.getTime() : false;
  const bounds = getEndorsementExpirationBounds(now);

  return (
    <>
      <PageHeader
        eyebrow="Supporter review"
        title="Review the frozen version"
        description={"Invitation for " + request.email + ". Endorse only if this exact version matches your experience."}
        status="attestation"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.58fr_0.42fr] lg:px-12">
        <DocumentPreview
          title={version.letter.title}
          candidateName={version.letter.candidateName}
          content={version.contentSnapshot}
          version={"v" + version.versionNumber}
          frozenAt={version.frozenAt.toISOString()}
          contentHash={version.contentHash}
        />
        <Card>
          <CardHeader>
            <CardTitle>Your endorsement</CardTitle>
            <CardDescription>
              You are reviewing a frozen version, not writing from scratch. Request link expires {request.expiresAt ? formatDateTime(request.expiresAt) : "never"}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {request.endorsement ? (
              <StateNotice
                icon={<CheckCircle2 className="size-5" />}
                title="Already endorsed"
                body="This request already has a recorded endorsement in the candidate's local OpenLOS database."
              />
            ) : expired ? (
              <StateNotice
                icon={<AlertCircle className="size-5" />}
                title="Request link expired"
                body="The request link is no longer valid. Ask the candidate to create a new request for the frozen version."
              />
            ) : (
              <SupporterReviewForm
                token={token}
                defaultExpiration={formatDateInput(bounds.defaultValue)}
                minExpiration={formatDateInput(bounds.min)}
                maxExpiration={formatDateInput(bounds.max)}
              />
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}

function StateNotice({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/25 p-4 text-sm leading-6 text-muted-foreground">
      <div className="mb-2 flex items-center gap-2 font-medium text-foreground">
        {icon}
        {title}
      </div>
      {body}
    </div>
  );
}
