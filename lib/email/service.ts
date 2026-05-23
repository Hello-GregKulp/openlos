import nodemailer from "nodemailer";

import { getSmtpConfig, type SmtpConfig } from "@/lib/config";
import {
  endorsementRequestHtml,
  endorsementRequestSubject,
  endorsementRequestText,
} from "@/lib/email/templates";

type SendEndorsementRequestInput = {
  candidateName: string;
  supporterEmail: string;
  reviewUrl: string;
  versionNumber: number;
  contentHash: string;
  requestExpiresAt: string;
  message?: string;
};

type SendSmtpTestInput = {
  recipient: string;
};

async function createTransport() {
  const config = await getSmtpConfig();

  if (!config.configured) {
    throw new Error("SMTP is not configured.");
  }

  return {
    config,
    transport: nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.securityMode === "ssl",
      ignoreTLS: config.securityMode === "none",
      requireTLS: config.securityMode === "starttls",
      auth:
        config.username && config.password
          ? {
              user: config.username,
              pass: config.password,
            }
          : undefined,
    }),
  };
}

export async function sendEndorsementRequestEmail(input: SendEndorsementRequestInput) {
  const { config, transport } = await createTransport();
  const subject = endorsementRequestSubject(input.candidateName);

  const result = await transport.sendMail({
    from: config.from,
    to: input.supporterEmail,
    subject,
    text: endorsementRequestText(input),
    html: endorsementRequestHtml(input),
  });

  return formatSendResult(result, config);
}

export async function sendSmtpTestEmail(input: SendSmtpTestInput) {
  const { config, transport } = await createTransport();
  const result = await transport.sendMail({
    from: config.from,
    to: input.recipient,
    subject: "OpenLOS SMTP test",
    text:
      "OpenLOS sent this test email using your configured SMTP settings. No external account was created by OpenLOS.",
    html:
      "<p>OpenLOS sent this test email using your configured SMTP settings.</p><p>No external account was created by OpenLOS.</p>",
  });

  return formatSendResult(result, config);
}

function formatSendResult(result: Awaited<ReturnType<nodemailer.Transporter["sendMail"]>>, config: SmtpConfig) {
  return {
    messageId: result.messageId,
    envelope: result.envelope,
    transport: "smtp",
    host: config.host,
  };
}
