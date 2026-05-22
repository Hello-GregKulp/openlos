import { MailPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function EndorsementRequestForm() {
  return (
    <form className="grid gap-4">
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="email">
          Supporter email
        </label>
        <Input id="email" type="email" placeholder="name@example.com" />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="expires">
          Request expiration
        </label>
        <Input id="expires" type="date" />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="message">
          Optional note
        </label>
        <Textarea
          id="message"
          placeholder="I am not asking you to write a letter from scratch. Please review this frozen version and endorse it only if it matches your experience."
        />
      </div>
      <Button type="button">
        <MailPlus />
        Prepare request
      </Button>
    </form>
  );
}
