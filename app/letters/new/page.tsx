import { DraftForm } from "@/components/draft-form";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function NewLetterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Draft"
        title="Create a draft"
        description="Write the candidate-owned statement. Save it locally before freezing a version."
        status="editable"
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.72fr_0.28fr] lg:px-12">
        <Card>
          <CardHeader>
            <CardTitle>Draft editor</CardTitle>
            <CardDescription>
              Saving creates a durable SQLite record through Prisma.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DraftForm />
          </CardContent>
        </Card>
        <aside className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Draft rule</CardTitle>
              <CardDescription>
                Draft content can change freely. Endorsements attach only after this
                draft is frozen into a version.
              </CardDescription>
            </CardHeader>
          </Card>
        </aside>
      </section>
    </>
  );
}
