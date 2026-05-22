import Link from "next/link";
import { Archive, Save } from "lucide-react";

import { FreezeConfirmation } from "@/components/freeze-confirmation";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { mockLetter } from "@/lib/mock-data";

export default async function LetterDraftPage({
  params,
}: {
  params: Promise<{ letterId: string }>;
}) {
  const { letterId } = await params;

  return (
    <>
      <PageHeader
        eyebrow="Editable draft"
        title={mockLetter.title}
        description={`Editing ${mockLetter.candidateName}'s candidate-owned statement. Route id: ${letterId}.`}
        status="draft editable"
      >
        <Button variant="outline">
          <Save />
          Save
        </Button>
        <FreezeConfirmation />
      </PageHeader>
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.72fr_0.28fr] lg:px-12">
        <Card>
          <CardHeader>
            <CardTitle>Draft editor</CardTitle>
            <CardDescription>
              This placeholder editor keeps the product focused on the document itself.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              className="min-h-[560px] font-serif text-base leading-8"
              defaultValue={mockLetter.draft.content}
            />
          </CardContent>
        </Card>
        <aside className="grid gap-6 content-start">
          <Card>
            <CardHeader>
              <CardTitle>Freeze checkpoint</CardTitle>
              <CardDescription>
                A frozen version captures content, version number, timestamp, and hash.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href={`/letters/${mockLetter.id}/versions/${mockLetter.latestVersion.id}`}>
                  <Archive />
                  View frozen v1
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Trust rules</CardTitle>
              <CardDescription>
                Edits after freezing require a new version. Existing signer links stay
                tied to their original snapshot.
              </CardDescription>
            </CardHeader>
          </Card>
        </aside>
      </section>
    </>
  );
}
