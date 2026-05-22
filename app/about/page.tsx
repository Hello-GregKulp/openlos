import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Project notes"
        title="Quiet software for human attestation"
        description="OpenLOS is an open-source local-first foundation for reusable support letters and version-specific endorsements."
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-3 lg:px-12">
        {[
          [
            "Not a social network",
            "The exported artifact is the primary product. There are no feeds, follower loops, viral prompts, or public reputation games.",
          ],
          [
            "Not DocuSign",
            "OpenLOS borrows the clarity of review flows but does not claim legal e-signature compliance.",
          ],
          [
            "Not AI writing",
            "The core product is human review of a candidate-owned frozen statement, not automated persuasion.",
          ],
        ].map(([title, description]) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Documentation</CardTitle>
            <CardDescription>
              The repository includes philosophy, architecture, security and trust, and
              roadmap documents for the next iteration.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/letters">Open letters</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/exports/version_gregory_support_v1/preview">View preview</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
