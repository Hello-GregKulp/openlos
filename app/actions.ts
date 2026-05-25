"use server";

import { randomBytes } from "node:crypto";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { buildAppUrl, isSmtpConfigured, saveLocalConnectivitySettings } from "@/lib/config";
import {
  getEndorsementExpirationBounds,
  getRequestExpiresAt,
  parseDateInput,
} from "@/lib/dates";
import { prisma } from "@/lib/db";
import { sendEndorsementRequestEmail, sendSmtpTestEmail } from "@/lib/email/service";
import { createContentHash } from "@/lib/hash";
import {
  deleteDraftLocal,
  deleteEndorsementLocal,
  deleteExportRecordLocal,
  deleteFrozenVersionLocal,
  deleteLetterLocal,
  deleteSignatureRequestLocal,
} from "@/lib/local-asset-management";
import {
  connectivitySettingsSchema,
  endorsementSchema,
  getFormString,
  letterDraftSchema,
  signatureRequestSchema,
  smtpTestSchema,
} from "@/lib/validation";

type FormErrors = Record<string, string>;

export type DraftFormState = {
  status: "idle" | "success" | "error";
  message: string;
  letterId?: string;
  errors?: FormErrors;
};

export type RequestFormState = {
  status: "idle" | "success" | "error";
  message: string;
  requestUrl?: string;
  errors?: FormErrors;
};

export type EndorsementFormState = {
  status: "idle" | "success" | "error";
  message: string;
  redirectTo?: string;
  errors?: FormErrors;
};

export type ConnectivityFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: FormErrors;
};

export async function saveConnectivitySettingsAction(
  _previousState: ConnectivityFormState,
  formData: FormData,
): Promise<ConnectivityFormState> {
  const parsed = connectivitySettingsSchema.safeParse({
    appBaseUrl: getFormString(formData, "appBaseUrl"),
    smtpHost: getFormString(formData, "smtpHost"),
    smtpPort: getFormString(formData, "smtpPort"),
    smtpUsername: getFormString(formData, "smtpUsername"),
    smtpPassword: getFormString(formData, "smtpPassword") || undefined,
    clearSmtpPassword: formData.get("clearSmtpPassword") === "on",
    smtpFromAddress: getFormString(formData, "smtpFromAddress"),
    smtpFromName: getFormString(formData, "smtpFromName"),
    smtpSecurityMode: getFormString(formData, "smtpSecurityMode"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Connectivity settings were not saved. Fix the highlighted fields.",
      errors: flattenErrors(parsed.error.flatten().fieldErrors),
    };
  }

  await saveLocalConnectivitySettings(parsed.data);

  revalidatePath("/settings/connectivity");
  revalidatePath("/requests");
  revalidatePath("/letters");

  return {
    status: "success",
    message:
      "Connectivity settings saved to local SQLite. Environment variables still override matching fields.",
  };
}

export async function sendSmtpTestEmailAction(
  _previousState: ConnectivityFormState,
  formData: FormData,
): Promise<ConnectivityFormState> {
  const parsed = smtpTestSchema.safeParse({
    testEmailRecipient: getFormString(formData, "testEmailRecipient"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Test email was not sent. Enter a valid recipient.",
      errors: flattenErrors(parsed.error.flatten().fieldErrors),
    };
  }

  try {
    await sendSmtpTestEmail({ recipient: parsed.data.testEmailRecipient });
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? `Test failed: ${error.message}`
          : "Test failed. Check your SMTP host, credentials, and network access.",
    };
  }

  return {
    status: "success",
    message: "Test succeeded. SMTP accepted the message for delivery.",
  };
}

export async function saveDraftAction(
  _previousState: DraftFormState,
  formData: FormData,
): Promise<DraftFormState> {
  const letterId = getFormString(formData, "letterId");
  const parsed = letterDraftSchema.safeParse({
    title: getFormString(formData, "title"),
    candidateName: getFormString(formData, "candidateName"),
    content: getFormString(formData, "content"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Draft was not saved. Fix the highlighted fields.",
      errors: flattenErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const title = parsed.data.title.trim();
  const candidateName = parsed.data.candidateName.trim();
  const { content } = parsed.data;

  const letter = letterId
    ? await prisma.letter.update({
        where: { id: letterId },
        data: {
          title,
          candidateName,
          status: "draft",
          draft: {
            upsert: {
              create: { content },
              update: { content },
            },
          },
        },
      })
    : await prisma.letter.create({
        data: {
          title,
          candidateName,
          status: "draft",
          draft: {
            create: { content },
          },
        },
      });

  await prisma.auditEvent.create({
    data: {
      entityType: "Letter",
      entityId: letter.id,
      eventType: "draft_saved",
      metadata: JSON.stringify({ title, candidateName }),
    },
  });

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${letter.id}`);

  return {
    status: "success",
    message: "Draft saved to local SQLite.",
    letterId: letter.id,
  };
}

export async function freezeDraftAction(formData: FormData) {
  const letterId = getFormString(formData, "letterId");
  const letter = await prisma.letter.findUnique({
    where: { id: letterId },
    include: {
      draft: true,
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
  });

  if (!letter || !letter.draft || !letter.draft.content.trim()) {
    redirect(letter ? `/letters/${letter.id}?freezeError=missing-draft` : "/letters/new");
  }

  const latestVersion = letter.versions[0];
  const versionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;
  const frozenAt = new Date();
  const contentHash = createContentHash(letter.draft.content);

  const version = await prisma.letterVersion.create({
    data: {
      letterId: letter.id,
      versionNumber,
      contentSnapshot: letter.draft.content,
      contentHash,
      frozenAt,
    },
  });

  await prisma.letter.update({
    where: { id: letter.id },
    data: { status: "frozen" },
  });

  await prisma.auditEvent.create({
    data: {
      entityType: "LetterVersion",
      entityId: version.id,
      eventType: "version_frozen",
      metadata: JSON.stringify({ letterId: letter.id, versionNumber, contentHash }),
    },
  });

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${letter.id}`);
  revalidatePath(`/letters/${letter.id}/versions/${version.id}`);

  redirect(`/letters/${letter.id}/versions/${version.id}`);
}

export async function createDraftFromVersionAction(formData: FormData) {
  const letterId = getFormString(formData, "letterId");
  const versionId = getFormString(formData, "versionId");
  const version = await prisma.letterVersion.findFirst({
    where: { id: versionId, letterId },
    include: { letter: true },
  });

  if (!version) {
    redirect("/letters");
  }

  await prisma.$transaction([
    prisma.letterDraft.deleteMany({
      where: { letterId: version.letterId },
    }),
    prisma.letterDraft.create({
      data: {
        letterId: version.letterId,
        sourceVersionId: version.id,
        content: version.contentSnapshot,
      },
    }),
    prisma.letter.update({
      where: { id: version.letterId },
      data: { status: "draft" },
    }),
    prisma.auditEvent.create({
      data: {
        entityType: "LetterDraft",
        entityId: version.letterId,
        eventType: "draft_created_from_version",
        metadata: JSON.stringify({
          letterId: version.letterId,
          sourceVersionId: version.id,
          sourceVersionNumber: version.versionNumber,
        }),
      },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${version.letterId}`);
  revalidatePath(`/letters/${version.letterId}/versions/${version.id}`);

  redirect(`/letters/${version.letterId}?revisionFrom=v${version.versionNumber}`);
}

export async function createSignatureRequestAction(
  _previousState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const letterId = getFormString(formData, "letterId");
  const versionId = getFormString(formData, "versionId");
  const parsed = signatureRequestSchema.safeParse({
    email: getFormString(formData, "email"),
    message: getFormString(formData, "message") || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Request was not created. Check the supporter email.",
      errors: flattenErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const version = await prisma.letterVersion.findFirst({
    where: { id: versionId, letterId },
    include: { letter: true },
  });

  if (!version) {
    return {
      status: "error",
      message: "Frozen version was not found for this letter.",
      errors: { email: "Open a saved letter and choose one frozen version." },
    };
  }

  const now = new Date();
  const expiresAt = getRequestExpiresAt(now);
  const token = randomBytes(32).toString("base64url");
  const requestUrl = await buildAppUrl(`/sign/${token}`);
  const smtpConfigured = await isSmtpConfigured();

  const request = await prisma.signatureRequest.create({
    data: {
      letterVersionId: version.id,
      email: parsed.data.email,
      token,
      status: smtpConfigured ? "sent" : "pending",
      sentAt: now,
      expiresAt,
    },
  });

  if (smtpConfigured) {
    try {
      await sendEndorsementRequestEmail({
        candidateName: version.letter.candidateName,
        supporterEmail: parsed.data.email,
        reviewUrl: requestUrl,
        versionNumber: version.versionNumber,
        contentHash: version.contentHash,
        requestExpiresAt: expiresAt.toISOString(),
        message: parsed.data.message,
      });
    } catch {
      await prisma.signatureRequest.update({
        where: { id: request.id },
        data: { status: "email_failed" },
      });

      return {
        status: "error",
        message:
          "The request link was created, but SMTP delivery failed. Copy the link and send it manually.",
        requestUrl,
      };
    }
  }

  await prisma.auditEvent.create({
    data: {
      entityType: "SignatureRequest",
      entityId: request.id,
      eventType: smtpConfigured ? "request_emailed" : "request_link_generated",
      metadata: JSON.stringify({
        letterId: version.letterId,
        versionId: version.id,
        email: parsed.data.email,
        expiresAt: expiresAt.toISOString(),
      }),
    },
  });

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${version.letterId}`);
  revalidatePath(`/letters/${version.letterId}/versions/${version.id}`);
  revalidatePath(`/letters/${version.letterId}/versions/${version.id}/requests`);

  return {
    status: "success",
    message: smtpConfigured
      ? "Endorsement email sent. The request link expires automatically in 3 months."
      : "Request link generated. Copy it and send it manually.",
    requestUrl,
  };
}

export async function submitEndorsementAction(
  _previousState: EndorsementFormState,
  formData: FormData,
): Promise<EndorsementFormState> {
  const token = getFormString(formData, "token");
  const parsed = endorsementSchema.safeParse({
    fullName: getFormString(formData, "fullName"),
    roleTitle: getFormString(formData, "roleTitle"),
    relationship: getFormString(formData, "relationship"),
    contactInfo: getFormString(formData, "contactInfo") || undefined,
    endorsementExpiresAt: getFormString(formData, "endorsementExpiresAt"),
    signatureType: getFormString(formData, "signatureType"),
    signatureValue: getFormString(formData, "signatureValue"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Endorsement was not submitted. Fix the highlighted fields.",
      errors: flattenErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const request = await prisma.signatureRequest.findUnique({
    where: { token },
    include: { endorsement: true },
  });

  if (!request) {
    return {
      status: "error",
      message: "This request link was not found.",
    };
  }

  if (request.endorsement) {
    return {
      status: "error",
      message: "This request has already been endorsed.",
    };
  }

  const now = new Date();

  if (request.expiresAt && request.expiresAt.getTime() < now.getTime()) {
    return {
      status: "error",
      message: "This request link has expired.",
    };
  }

  const endorsementExpiresAt = parseDateInput(parsed.data.endorsementExpiresAt);

  if (!endorsementExpiresAt) {
    return {
      status: "error",
      message: "Choose a valid endorsement expiration date.",
      errors: { endorsementExpiresAt: "Use a valid date." },
    };
  }

  const bounds = getEndorsementExpirationBounds(now);

  if (endorsementExpiresAt.getTime() < bounds.min.getTime()) {
    return {
      status: "error",
      message: "Endorsement validity must be at least 14 days.",
      errors: {
        endorsementExpiresAt: "Choose a date at least 14 days from signing.",
      },
    };
  }

  if (endorsementExpiresAt.getTime() > bounds.max.getTime()) {
    return {
      status: "error",
      message: "Endorsement validity cannot exceed 1 year.",
      errors: {
        endorsementExpiresAt: "Choose a date no later than 1 year from signing.",
      },
    };
  }

  const endorsement = await prisma.endorsement.create({
    data: {
      letterVersionId: request.letterVersionId,
      signatureRequestId: request.id,
      fullName: parsed.data.fullName,
      roleTitle: parsed.data.roleTitle,
      relationship: parsed.data.relationship,
      contactInfo: parsed.data.contactInfo ?? null,
      signatureType: parsed.data.signatureType,
      signatureValue: parsed.data.signatureValue,
      endorsementExpiresAt,
      signedAt: now,
      status: "active",
    },
  });

  await prisma.signatureRequest.update({
    where: { id: request.id },
    data: { status: "endorsed" },
  });

  await prisma.auditEvent.create({
    data: {
      entityType: "Endorsement",
      entityId: endorsement.id,
      eventType: "endorsement_submitted",
      metadata: JSON.stringify({
        requestId: request.id,
        versionId: request.letterVersionId,
        endorsementExpiresAt: endorsementExpiresAt.toISOString(),
      }),
    },
  });

  revalidatePath("/");
  revalidatePath(`/sign/${token}`);
  revalidatePath(`/sign/${token}/submitted`);

  return {
    status: "success",
    message: "Endorsement recorded in local SQLite.",
    redirectTo: `/sign/${token}/submitted`,
  };
}

export async function deleteLetterAction(formData: FormData) {
  const letterId = getFormString(formData, "letterId");
  const result = letterId ? await deleteLetterLocal(prisma, letterId) : null;

  if (!result) {
    redirect("/letters?assetDeleteError=missing-letter");
  }

  revalidatePath("/");
  revalidatePath("/letters");

  redirect("/letters?assetDeleted=letter");
}

export async function deleteDraftAction(formData: FormData) {
  const letterId = getFormString(formData, "letterId");
  const result = letterId ? await deleteDraftLocal(prisma, letterId) : null;

  if (!result) {
    redirect(`/letters/${letterId || ""}?assetDeleteError=missing-draft`);
  }

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${result.letterId}`);

  redirect(`/letters/${result.letterId}?assetDeleted=draft`);
}

export async function deleteFrozenVersionAction(formData: FormData) {
  const versionId = getFormString(formData, "versionId");
  const result = versionId ? await deleteFrozenVersionLocal(prisma, versionId) : null;

  if (!result) {
    redirect("/letters?assetDeleteError=missing-version");
  }

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${result.letterId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/requests`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/exports`);

  redirect(`/letters/${result.letterId}?assetDeleted=version`);
}

export async function deleteEndorsementAction(formData: FormData) {
  const endorsementId = getFormString(formData, "endorsementId");
  const result = endorsementId ? await deleteEndorsementLocal(prisma, endorsementId) : null;

  if (!result) {
    redirect("/letters?assetDeleteError=missing-endorsement");
  }

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${result.letterId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/requests`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/exports`);

  redirect(
    `/letters/${result.letterId}/versions/${result.versionId}?assetDeleted=endorsement`,
  );
}

export async function deleteSignatureRequestAction(formData: FormData) {
  const requestId = getFormString(formData, "requestId");
  const returnTo = getFormString(formData, "returnTo");
  const result = requestId ? await deleteSignatureRequestLocal(prisma, requestId) : null;

  if (!result) {
    redirect("/letters?assetDeleteError=missing-request");
  }

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${result.letterId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/requests`);

  const path =
    returnTo === "version"
      ? `/letters/${result.letterId}/versions/${result.versionId}`
      : `/letters/${result.letterId}/versions/${result.versionId}/requests`;

  redirect(`${path}?assetDeleted=request`);
}

export async function deleteExportRecordAction(formData: FormData) {
  const exportRecordId = getFormString(formData, "exportRecordId");
  const result = exportRecordId ? await deleteExportRecordLocal(prisma, exportRecordId) : null;

  if (!result) {
    redirect("/letters?assetDeleteError=missing-export");
  }

  revalidatePath("/");
  revalidatePath("/letters");
  revalidatePath(`/letters/${result.letterId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}`);
  revalidatePath(`/letters/${result.letterId}/versions/${result.versionId}/exports`);

  redirect(`/letters/${result.letterId}/versions/${result.versionId}/exports?assetDeleted=export`);
}

function flattenErrors(errors: Record<string, string[] | undefined>): FormErrors {
  return Object.fromEntries(
    Object.entries(errors)
      .map(([key, value]) => [key, value?.[0]])
      .filter((entry): entry is [string, string] => Boolean(entry[1])),
  );
}
