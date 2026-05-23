import { Settings } from "lucide-react";

import { ConnectivitySettingsForm } from "@/components/connectivity-settings-form";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { getConnectivitySettingsView } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function ConnectivitySettingsPage() {
  const settings = await getConnectivitySettingsView();

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Connectivity"
        description="Configure local email delivery, supporter link reachability, and an optional tunnel workflow without provisioning external services."
        status={settings.smtpStatus.label}
      >
        <Badge variant="outline">
          <Settings className="mr-1 size-3" />
          local-first
        </Badge>
      </PageHeader>
      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <ConnectivitySettingsForm settings={settings} />
      </section>
    </>
  );
}
