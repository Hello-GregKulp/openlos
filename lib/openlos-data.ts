import { getAppBaseUrl } from "@/lib/config";
import { prisma } from "@/lib/db";
import {
  formatDateTime,
  getDerivedEndorsementStatus,
  getDerivedRequestStatus,
} from "@/lib/dates";
import type { ExportInput } from "@/lib/export/types";
import { project } from "@/lib/project";

export async function getHomeSummary() {
  const [letterCount, activeDraftCount, frozenVersionCount, endorsementCount] =
    await Promise.all([
      prisma.letter.count(),
      prisma.letterDraft.count(),
      prisma.letterVersion.count(),
      prisma.endorsement.count(),
    ]);

  return {
    letterCount,
    activeDraftCount,
    frozenVersionCount,
    endorsementCount,
  };
}

export async function getLetterBrowseItems() {
  const letters = await prisma.letter.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      draft: {
        include: {
          sourceVersion: {
            select: { versionNumber: true },
          },
        },
      },
      versions: {
        orderBy: { versionNumber: "desc" },
        include: {
          _count: {
            select: { endorsements: true },
          },
        },
      },
    },
  });

  return letters.map((letter) => {
    const latestVersion = letter.versions[0] ?? null;
    const endorsementCount = letter.versions.reduce(
      (total, version) => total + version._count.endorsements,
      0,
    );

    return {
      id: letter.id,
      title: letter.title,
      candidateName: letter.candidateName,
      updatedAt: letter.updatedAt.toISOString(),
      updatedAtLabel: formatDateTime(letter.updatedAt),
      hasDraft: Boolean(letter.draft),
      draftSourceVersionNumber: letter.draft?.sourceVersion?.versionNumber ?? null,
      statusLabel: getLetterStatus(Boolean(letter.draft), Boolean(latestVersion)),
      latestVersion: latestVersion
        ? {
            id: latestVersion.id,
            versionNumber: latestVersion.versionNumber,
            frozenAt: latestVersion.frozenAt.toISOString(),
            frozenAtLabel: formatDateTime(latestVersion.frozenAt),
          }
        : null,
      endorsementCount,
    };
  });
}

function getLetterStatus(hasDraft: boolean, hasFrozenVersion: boolean) {
  if (hasDraft && hasFrozenVersion) {
    return "Draft + frozen";
  }

  if (hasDraft) {
    return "Draft";
  }

  if (hasFrozenVersion) {
    return "Frozen only";
  }

  return "Empty";
}

export async function getLetterWorkspace(letterId: string) {
  return prisma.letter.findUnique({
    where: { id: letterId },
    include: {
      draft: {
        include: {
          sourceVersion: {
            select: { id: true, versionNumber: true, frozenAt: true },
          },
        },
      },
      versions: {
        orderBy: { versionNumber: "desc" },
        include: {
          _count: {
            select: {
              endorsements: true,
              exports: true,
              signatureRequests: true,
            },
          },
        },
      },
    },
  });
}

export async function getFrozenVersion(versionId: string) {
  return prisma.letterVersion.findUnique({
    where: { id: versionId },
    include: {
      letter: true,
      signatureRequests: {
        orderBy: { createdAt: "desc" },
        include: { endorsement: true },
      },
      endorsements: {
        orderBy: { signedAt: "desc" },
      },
      exports: {
        orderBy: { generatedAt: "desc" },
      },
    },
  });
}

export async function getSignatureRequestByToken(token: string) {
  return prisma.signatureRequest.findUnique({
    where: { token },
    include: {
      endorsement: true,
      letterVersion: {
        include: {
          letter: true,
        },
      },
    },
  });
}

export function serializeEndorsement(endorsement: {
  id: string;
  fullName: string;
  roleTitle: string;
  relationship: string;
  contactInfo: string | null;
  signatureType: string;
  signatureValue: string;
  endorsementExpiresAt: Date;
  signedAt: Date;
  status: string;
}) {
  const status = getDerivedEndorsementStatus(
    endorsement.endorsementExpiresAt,
    endorsement.status,
  );

  return {
    id: endorsement.id,
    fullName: endorsement.fullName,
    roleTitle: endorsement.roleTitle,
    relationship: endorsement.relationship,
    contactInfo: endorsement.contactInfo ?? "",
    signatureType: endorsement.signatureType,
    signatureValue: endorsement.signatureValue,
    endorsementExpiresAt: endorsement.endorsementExpiresAt.toISOString(),
    endorsementExpiresAtLabel: formatDateTime(endorsement.endorsementExpiresAt),
    signedAt: endorsement.signedAt.toISOString(),
    signedAtLabel: formatDateTime(endorsement.signedAt),
    status,
  };
}

export function serializeSignatureRequest(request: {
  id: string;
  email: string;
  token: string;
  status: string;
  sentAt: Date;
  expiresAt: Date | null;
  endorsement?: { id: string } | null;
}) {
  const status = request.endorsement
    ? "endorsed"
    : getDerivedRequestStatus(request.expiresAt, request.status);

  return {
    id: request.id,
    email: request.email,
    token: request.token,
    status,
    hasEndorsement: Boolean(request.endorsement),
    sentAt: request.sentAt.toISOString(),
    sentAtLabel: formatDateTime(request.sentAt),
    expiresAt: request.expiresAt?.toISOString() ?? null,
    expiresAtLabel: request.expiresAt ? formatDateTime(request.expiresAt) : "No expiration set",
  };
}

export function serializeExportRecord(record: {
  id: string;
  format: string;
  generatedAt: Date;
  contentHash: string;
}) {
  return {
    id: record.id,
    format: record.format.toUpperCase(),
    generatedAt: record.generatedAt.toISOString(),
    generatedAtLabel: formatDateTime(record.generatedAt),
    contentHash: record.contentHash,
  };
}

export async function getExportInput(versionId: string): Promise<ExportInput | null> {
  const version = await getFrozenVersion(versionId);

  if (!version) {
    return null;
  }

  const endorsements = version.endorsements.map(serializeEndorsement);
  const generationTimestamp = new Date().toISOString();
  const sourceUrl = `${await getAppBaseUrl()}/letters/${version.letter.id}/versions/${version.id}`;

  return {
    letterId: version.letter.id,
    versionId: version.id,
    title: version.letter.title,
    candidateName: version.letter.candidateName,
    content: version.contentSnapshot,
    versionNumber: version.versionNumber,
    frozenAt: version.frozenAt.toISOString(),
    contentHash: version.contentHash,
    endorsements,
    provenance: {
      projectName: project.name,
      sourceUrl,
      githubUrl: project.githubUrl,
      license: project.license,
      copyright: project.copyright,
      letterId: version.letter.id,
      versionId: version.id,
      letterVersion: `v${version.versionNumber}`,
      frozenTimestamp: version.frozenAt.toISOString(),
      contentHash: version.contentHash,
      generationTimestamp,
    },
  };
}
