import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function NewLetterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Draft"
        title="Create a letter draft"
        description="Start with a candidate-owned support statement. Drafts remain editable until a frozen version is created."
      />
      <section className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[0.72fr_0.28fr] lg:px-12">
        <Card>
          <CardHeader>
            <CardTitle>Letter details</CardTitle>
            <CardDescription>
              This is a local UI skeleton. Persistence will connect through Prisma.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-5">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="title">
                    Title
                  </label>
                  <Input id="title" placeholder="Professional Support Letter" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="candidateName">
                    Candidate name
                  </label>
                  <Input id="candidateName" placeholder="Gregory Kulp" />
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="content">
                  Draft content
                </label>
                <Textarea
                  id="content"
                  className="min-h-[420px] font-serif text-base leading-8"
                  placeholder="Write the reusable support statement here."
                />
              </div>
              <div className="flex justify-end">
                <Button asChild>
                  <Link href="/letters/letter_gregory_support">
                    Save draft
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Draft rule</CardTitle>
            <CardDescription>
              Draft content can change freely. Endorsements cannot attach until the
              draft is frozen into a version.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </>
  );
}
