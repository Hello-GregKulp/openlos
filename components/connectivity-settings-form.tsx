"use client";

import { useActionState, type ReactNode } from "react";
import { MailCheck, Save, Send } from "lucide-react";

import {
  saveConnectivitySettingsAction,
  sendSmtpTestEmailAction,
  type ConnectivityFormState,
} from "@/app/actions";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ConnectivitySettingsView, SettingSource } from "@/lib/config";

const initialState: ConnectivityFormState = {
  status: "idle",
  message: "",
};

const cloudflaredCommand = "cloudflared tunnel --url http://localhost:3000";

export function ConnectivitySettingsForm({ settings }: { settings: ConnectivitySettingsView }) {
  const [saveState, saveAction, savePending] = useActionState(
    saveConnectivitySettingsAction,
    initialState,
  );
  const [testState, testAction, testPending] = useActionState(
    sendSmtpTestEmailAction,
    initialState,
  );

  const testStatus =
    testState.status === "success"
      ? "Test succeeded"
      : testState.status === "error"
        ? "Test failed"
        : settings.smtpStatus.label;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.58fr_0.42fr]">
      <div className="grid content-start gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>SMTP</CardTitle>
                <CardDescription>{settings.smtpStatus.description}</CardDescription>
              </div>
              <Badge variant={settings.smtpStatus.configured ? "outline" : "muted"}>
                {testStatus}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <form action={saveAction} className="grid gap-4">
              <input type="hidden" name="appBaseUrl" value={settings.local.appBaseUrl || settings.effective.appBaseUrl} />
              <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                <Field
                  label="SMTP host"
                  htmlFor="smtpHost"
                  error={saveState.errors?.smtpHost}
                  source={settings.sources.smtpHost}
                >
                  <Input
                    id="smtpHost"
                    name="smtpHost"
                    defaultValue={settings.local.smtpHost}
                    placeholder="smtp.example.com"
                  />
                </Field>
                <Field
                  label="Port"
                  htmlFor="smtpPort"
                  error={saveState.errors?.smtpPort}
                  source={settings.sources.smtpPort}
                >
                  <Input
                    id="smtpPort"
                    name="smtpPort"
                    inputMode="numeric"
                    defaultValue={settings.local.smtpPort || "587"}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Username"
                  htmlFor="smtpUsername"
                  error={saveState.errors?.smtpUsername}
                  source={settings.sources.smtpUsername}
                >
                  <Input
                    id="smtpUsername"
                    name="smtpUsername"
                    defaultValue={settings.local.smtpUsername}
                    placeholder="SMTP username"
                  />
                </Field>
                <Field
                  label="Password"
                  htmlFor="smtpPassword"
                  error={saveState.errors?.smtpPassword}
                  source={settings.sources.smtpPassword}
                >
                  <Input
                    id="smtpPassword"
                    name="smtpPassword"
                    type="password"
                    placeholder={
                      settings.local.hasStoredSmtpPassword || settings.effective.hasSmtpPassword
                        ? "Password is set; leave blank to keep"
                        : "SMTP password or app password"
                    }
                  />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  name="clearSmtpPassword"
                  type="checkbox"
                  className="size-4 rounded border-input"
                />
                Clear the locally stored SMTP password on save
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="From address"
                  htmlFor="smtpFromAddress"
                  error={saveState.errors?.smtpFromAddress}
                  source={settings.sources.smtpFromAddress}
                >
                  <Input
                    id="smtpFromAddress"
                    name="smtpFromAddress"
                    defaultValue={settings.local.smtpFromAddress}
                    placeholder="you@example.com"
                  />
                </Field>
                <Field
                  label="From name"
                  htmlFor="smtpFromName"
                  error={saveState.errors?.smtpFromName}
                  source={settings.sources.smtpFromName}
                >
                  <Input
                    id="smtpFromName"
                    name="smtpFromName"
                    defaultValue={settings.local.smtpFromName}
                    placeholder="OpenLOS"
                  />
                </Field>
              </div>
              <Field
                label="Security mode"
                htmlFor="smtpSecurityMode"
                error={saveState.errors?.smtpSecurityMode}
                source={settings.sources.smtpSecurityMode}
              >
                <select
                  id="smtpSecurityMode"
                  name="smtpSecurityMode"
                  defaultValue={settings.local.smtpSecurityMode || "starttls"}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="starttls">STARTTLS, usually port 587</option>
                  <option value="ssl">SSL/TLS, usually port 465</option>
                  <option value="none">None</option>
                </select>
              </Field>
              <p className="rounded-md border bg-muted/25 p-3 text-sm leading-6 text-muted-foreground">
                Environment variables override matching local fields. Locally saved SMTP secrets are stored in SQLite as plaintext in this MVP.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button type="submit" disabled={savePending}>
                  <Save />
                  {savePending ? "Saving..." : "Save SMTP settings"}
                </Button>
                <p
                  aria-live="polite"
                  className={
                    saveState.status === "error"
                      ? "text-sm text-destructive"
                      : "text-sm text-muted-foreground"
                  }
                >
                  {saveState.message || "No SMTP credentials are created by OpenLOS."}
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Send Test Email</CardTitle>
                <CardDescription>Uses the effective SMTP settings shown by this instance.</CardDescription>
              </div>
              <MailCheck className="size-5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <form action={testAction} className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="testEmailRecipient">
                  Test email recipient
                </label>
                <Input
                  id="testEmailRecipient"
                  name="testEmailRecipient"
                  type="email"
                  placeholder="name@example.com"
                />
                {testState.errors?.testEmailRecipient ? (
                  <p className="text-sm text-destructive">{testState.errors.testEmailRecipient}</p>
                ) : null}
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={testPending} variant="outline" className="w-full sm:w-auto">
                  <Send />
                  {testPending ? "Sending..." : "Send test email"}
                </Button>
              </div>
              <p
                aria-live="polite"
                className={
                  testState.status === "error"
                    ? "text-sm text-destructive sm:col-span-2"
                    : "text-sm text-muted-foreground sm:col-span-2"
                }
              >
                {testState.message || "Test messages go only through the configured SMTP server."}
              </p>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid content-start gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>APP_BASE_URL</CardTitle>
                <CardDescription>
                  This is the URL supporters use to open endorsement requests and submit endorsements back to this local OpenLOS instance.
                </CardDescription>
              </div>
              <Badge variant="outline">{settings.appBaseUrlState.label}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <form action={saveAction} className="grid gap-4">
              <Field
                label="APP_BASE_URL"
                htmlFor="appBaseUrl"
                error={saveState.errors?.appBaseUrl}
                source={settings.sources.appBaseUrl}
              >
                <Input
                  id="appBaseUrl"
                  name="appBaseUrl"
                  defaultValue={settings.local.appBaseUrl || settings.effective.appBaseUrl}
                  placeholder="http://localhost:3000"
                />
              </Field>
              <input type="hidden" name="smtpHost" value={settings.local.smtpHost} />
              <input type="hidden" name="smtpPort" value={settings.local.smtpPort || "587"} />
              <input type="hidden" name="smtpUsername" value={settings.local.smtpUsername} />
              <input type="hidden" name="smtpFromAddress" value={settings.local.smtpFromAddress} />
              <input type="hidden" name="smtpFromName" value={settings.local.smtpFromName} />
              <input
                type="hidden"
                name="smtpSecurityMode"
                value={settings.local.smtpSecurityMode || "starttls"}
              />
              <p className="rounded-md border bg-muted/25 p-3 text-sm leading-6 text-muted-foreground">
                {settings.appBaseUrlState.description}
              </p>
              <Button type="submit" disabled={savePending} variant="outline">
                <Save />
                {savePending ? "Saving..." : "Save APP_BASE_URL"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cloudflare Tunnel</CardTitle>
            <CardDescription>
              Optional manual workflow. OpenLOS does not create Cloudflare accounts or provision persistent tunnels.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm leading-6 text-muted-foreground">
            <p className="rounded-md border bg-background p-3 text-foreground">
              Starting a tunnel makes this local OpenLOS instance reachable from the internet while the tunnel is active. Only share request links with people you trust.
            </p>
            <div className="grid gap-2 rounded-md border bg-muted/20 p-3">
              <p className="font-mono text-xs text-foreground">{cloudflaredCommand}</p>
              <CopyButton value={cloudflaredCommand} label="Copy command" />
            </div>
            <p>
              Paste the generated <span className="font-mono">https://*.trycloudflare.com</span> URL into APP_BASE_URL, save, then create new supporter request links.
            </p>
            <a className="text-foreground underline underline-offset-4" href="https://github.com/openlos/openlos#cloudflare-tunnel-workflow">
              README Cloudflare Tunnel instructions
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  source,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  source?: SettingSource;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium" htmlFor={htmlFor}>
          {label}
        </label>
        {source ? <SourceBadge source={source} /> : null}
      </div>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

function SourceBadge({ source }: { source: SettingSource }) {
  return (
    <Badge variant={source === "env" ? "outline" : "muted"}>
      {source === "env" ? "env" : source === "local" ? "saved" : "default"}
    </Badge>
  );
}
