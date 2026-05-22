import nodemailer from "nodemailer";

import {
  endorsementRequestHtml,
  endorsementRequestSubject,
  endorsementRequestText,
} from "@/lib/email/templates";

type SendEndorsementRequestInput = {
  candidateName: string;
  signerEmail: string;
  reviewUrl: string;
  versionNumber: number;
  contentHash: string;
};

function createTransport() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            }
          : undefined,
    });
  }

  return nodemailer.createTransport({
    jsonTransport: true,
  });
}

export async function sendEndorsementRequestEmail(input: SendEndorsementRequestInput) {
  const from = process.env.SMTP_FROM || "OpenLOS <no-reply@localhost>";
  const subject = endorsementRequestSubject(input.candidateName);

  const result = await createTransport().sendMail({
    from,
    to: input.signerEmail,
    subject,
    text: endorsementRequestText(input),
    html: endorsementRequestHtml(input),
  });

  return {
    messageId: result.messageId,
    envelope: result.envelope,
    transport: process.env.SMTP_HOST ? "smtp" : "json",
  };
}
