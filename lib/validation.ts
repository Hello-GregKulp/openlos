import { z } from "zod";

export const letterDraftSchema = z.object({
  title: z.string().min(2).max(160),
  candidateName: z.string().min(2).max(120),
  content: z.string().min(80).max(20000),
});

export const signatureRequestSchema = z.object({
  email: z.string().email(),
  expiresAt: z.string().optional(),
});

export const endorsementSchema = z.object({
  fullName: z.string().min(2).max(120),
  roleTitle: z.string().min(2).max(160),
  relationship: z.string().min(4).max(500),
  contactInfo: z.string().max(240).optional(),
  endorsementExpiresAt: z.string().min(1),
  signatureType: z.enum(["typed", "drawn"]),
  signatureValue: z.string().min(2),
});
