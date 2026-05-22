import { DocumentPreview } from "@/components/document-preview";
import { PageHeader } from "@/components/page-header";
import { SignerReviewForm } from "@/components/signer-review-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { findSignatureRequestByToken, mockLetter } from "@/lib/mock-data";

export default async function SignerReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const request = findSignatureRequestByToken(token);
  const version = mockLetter.latestVersion;

  return (
    <>
      <PageHeader
        eyebrow="Signer review"
        title="Review the frozen letter"
        description={`Invitation for ${request.email}. Endorse only if this exact version matches your experience.`}
        status="attestation"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.58fr_0.42fr] lg:px-12">
        <DocumentPreview
          title={mockLetter.title}
          candidateName={mockLetter.candidateName}
          content={version.contentSnapshot}
          version={`v${version.versionNumber}`}
          frozenAt={version.frozenAt}
          contentHash={version.contentHash}
        />
        <Card>
          <CardHeader>
            <CardTitle>Your endorsement</CardTitle>
            <CardDescription>
              This is an attestation against a frozen version, not a legal signature.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignerReviewForm token={token} />
          </CardContent>
        </Card>
      </section>
    </>
  );
}
