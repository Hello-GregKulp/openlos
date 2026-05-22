import Link from "next/link";
import {
  Archive,
  ArrowRight,
  FilePenLine,
  FileText,
  MailCheck,
  PackageOpen,
  ShieldCheck,
} from "lucide-react";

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
import { Separator } from "@/components/ui/separator";
import { mockEndorsements, mockLetter, mockSignatureRequests } from "@/lib/mock-data";

const flow = [
  { label: "Draft", icon: FilePenLine, href: "/letters/letter_gregory_support" },
  {
    label: "Freeze",
    icon: Archive,
    href: "/letters/letter_gregory_support/versions/version_gregory_support_v1",
  },
  {
    label: "Request",
    icon: MailCheck,
    href: "/letters/letter_gregory_support/versions/version_gregory_support_v1/signers",
  },
  { label: "Export", icon: PackageOpen, href: "/exports/version_gregory_support_v1" },
];

export default function HomePage() {
  const activeEndorsements = mockEndorsements.filter(
    (endorsement) => endorsement.status === "active",
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="Local-first endorsement workspace"
        title="Open Letter of Support"
        description="Create a reusable professional support letter, freeze exact versions, request human endorsements, and export a provenance-aware artifact."
        status="foundation"
      >
        <Button asChild>
          <Link href="/letters/new">
            <FileText />
            New letter
          </Link>
        </Button>
      </PageHeader>

      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[1.25fr_0.75fr] lg:px-12">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <CardTitle>{mockLetter.title}</CardTitle>
                  <CardDescription>Candidate: {mockLetter.candidateName}</CardDescription>
                </div>
                <Badge variant="outline">{mockLetter.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-4">
                {flow.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      href={item.href}
                      className="rounded-lg border bg-background p-4 transition-colors hover:bg-accent"
                      key={item.label}
                    >
                      <Icon className="mb-6 size-5 text-muted-foreground" />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{item.label}</span>
                        <ArrowRight className="size-4 text-muted-foreground" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Trust posture</CardTitle>
              <CardDescription>
                The MVP centers provenance over claims. It records what was endorsed,
                when it was frozen, and whether endorsements remain active.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {[
                ["Frozen version", "Immutable content snapshot with SHA-256 hash."],
                ["Signer agency", "Supporters can choose expiration and relationship context."],
                ["Export clarity", "PDF/DOCX artifacts include visible metadata footer."],
              ].map(([title, body]) => (
                <div className="rounded-lg border bg-muted/25 p-4" key={title}>
                  <ShieldCheck className="mb-3 size-5 text-muted-foreground" />
                  <h3 className="text-sm font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="grid gap-6 content-start">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
              <CardDescription>Current local workspace snapshot.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Metric label="Frozen versions" value="1" />
              <Metric label="Requests sent" value={String(mockSignatureRequests.length)} />
              <Metric label="Active endorsements" value={String(activeEndorsements)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Legal boundary</CardTitle>
              <CardDescription>
                OpenLOS records attestations and endorsements. It is not legal
                e-signature software.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/about">Read project notes</Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </section>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-serif text-3xl">{value}</span>
      </div>
      <Separator className="mt-3" />
    </div>
  );
}
