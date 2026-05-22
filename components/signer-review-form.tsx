import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SignatureInput } from "@/components/signature-input";

export function SignerReviewForm({ token }: { token: string }) {
  return (
    <form className="grid gap-5">
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="fullName">
          Full name
        </label>
        <Input id="fullName" name="fullName" placeholder="Your name" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="roleTitle">
            Role or title
          </label>
          <Input id="roleTitle" name="roleTitle" placeholder="Principal Engineer" />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="endorsementExpiresAt">
            Endorsement valid until
          </label>
          <Input id="endorsementExpiresAt" name="endorsementExpiresAt" type="date" />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="relationship">
          Relationship to candidate
        </label>
        <Textarea
          id="relationship"
          name="relationship"
          placeholder="Describe how you know the candidate's work."
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="contactInfo">
          Optional contact info
        </label>
        <Input id="contactInfo" name="contactInfo" placeholder="Email, phone, or professional URL" />
      </div>
      <SignatureInput />
      <Button asChild>
        <Link href={`/sign/${token}/submitted`}>
          <CheckCircle2 />
          Submit endorsement
        </Link>
      </Button>
    </form>
  );
}
