import { z } from "zod";

export const letterDraftSchema = z.object({
  title: z.string().max(160).refine((value) => value.trim().length > 0, "Title is required."),
  candidateName: z
    .string()
    .max(120)
    .refine((value) => value.trim().length > 0, "Candidate name is required."),
  content: z
    .string()
    .max(20000)
    .refine((value) => value.trim().length > 0, "Draft content is required."),
});

export const signatureRequestSchema = z.object({
  email: z.string().email(),
  message: z.string().max(1000).optional(),
});

export const endorsementSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  roleTitle: z.string().trim().min(2).max(160),
  relationship: z.string().trim().min(4).max(500),
  contactInfo: z.string().trim().max(240).optional(),
  endorsementExpiresAt: z.string().min(1),
  signatureType: z.enum(["typed", "drawn", "uploaded"]),
  signatureValue: z.string().min(2).max(2_000_000),
}).superRefine((value, context) => {
  if (value.signatureType === "typed" && value.signatureValue.trim().length < 2) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["signatureValue"],
      message: "Type your signature.",
    });
  }

  if (
    (value.signatureType === "drawn" || value.signatureType === "uploaded") &&
    !/^data:image\/(png|jpe?g|webp);base64,/i.test(value.signatureValue)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["signatureValue"],
      message: "Add a valid signature image.",
    });
  }
});

export function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}


export const connectivitySettingsSchema = z.object({
  appBaseUrl: z.string().url("Enter a valid APP_BASE_URL."),
  smtpHost: z.string().trim().max(255),
  smtpPort: z
    .string()
    .trim()
    .regex(/^\d{1,5}$/, "Enter a valid SMTP port."),
  smtpUsername: z.string().trim().max(255),
  smtpPassword: z.string().max(1000).optional(),
  clearSmtpPassword: z.boolean(),
  smtpFromAddress: z.string().trim().max(255),
  smtpFromName: z.string().trim().max(120),
  smtpSecurityMode: z.enum(["starttls", "ssl", "none"]),
});

export const smtpTestSchema = z.object({
  testEmailRecipient: z.string().email("Enter a valid test recipient."),
});
