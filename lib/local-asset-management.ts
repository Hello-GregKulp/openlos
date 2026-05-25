import type { PrismaClient } from "@prisma/client";

type AssetDb = PrismaClient;

export type LetterDeleteResult = {
  letterId: string;
};

export type DraftDeleteResult = {
  letterId: string;
};

export type FrozenVersionDeleteResult = {
  letterId: string;
  versionId: string;
};

export type EndorsementDeleteResult = {
  letterId: string;
  versionId: string;
  endorsementId: string;
};

export type SignatureRequestDeleteResult = {
  letterId: string;
  versionId: string;
  requestId: string;
};

export type ExportRecordDeleteResult = {
  letterId: string;
  versionId: string;
  exportRecordId: string;
};

export async function deleteLetterLocal(
  db: AssetDb,
  letterId: string,
): Promise<LetterDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const letter = await tx.letter.findUnique({
      where: { id: letterId },
      include: {
        versions: {
          select: { id: true },
        },
      },
    });

    if (!letter) {
      return null;
    }

    const versionIds = letter.versions.map((version) => version.id);

    if (versionIds.length) {
      await tx.endorsement.deleteMany({
        where: { letterVersionId: { in: versionIds } },
      });
      await tx.signatureRequest.deleteMany({
        where: { letterVersionId: { in: versionIds } },
      });
      await tx.exportRecord.deleteMany({
        where: { letterVersionId: { in: versionIds } },
      });
      await tx.letterDraft.updateMany({
        where: { sourceVersionId: { in: versionIds } },
        data: { sourceVersionId: null },
      });
      await tx.letterVersion.deleteMany({
        where: { letterId },
      });
    }

    await tx.letterDraft.deleteMany({
      where: { letterId },
    });
    await tx.letter.delete({
      where: { id: letterId },
    });

    return { letterId };
  });
}

export async function deleteDraftLocal(
  db: AssetDb,
  letterId: string,
): Promise<DraftDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const letter = await tx.letter.findUnique({
      where: { id: letterId },
      include: {
        draft: {
          select: { id: true },
        },
        versions: {
          select: { id: true },
          take: 1,
        },
      },
    });

    if (!letter?.draft) {
      return null;
    }

    await tx.letterDraft.delete({
      where: { letterId },
    });
    await tx.letter.update({
      where: { id: letterId },
      data: { status: letter.versions.length ? "frozen" : "empty" },
    });

    return { letterId };
  });
}

export async function deleteFrozenVersionLocal(
  db: AssetDb,
  versionId: string,
): Promise<FrozenVersionDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const version = await tx.letterVersion.findUnique({
      where: { id: versionId },
      include: {
        letter: {
          include: {
            draft: {
              select: { id: true },
            },
          },
        },
      },
    });

    if (!version) {
      return null;
    }

    await tx.endorsement.deleteMany({
      where: { letterVersionId: versionId },
    });
    await tx.signatureRequest.deleteMany({
      where: { letterVersionId: versionId },
    });
    await tx.exportRecord.deleteMany({
      where: { letterVersionId: versionId },
    });
    await tx.letterDraft.updateMany({
      where: { sourceVersionId: versionId },
      data: { sourceVersionId: null },
    });
    await tx.letterVersion.delete({
      where: { id: versionId },
    });

    const remainingVersion = await tx.letterVersion.findFirst({
      where: { letterId: version.letterId },
      select: { id: true },
    });

    await tx.letter.update({
      where: { id: version.letterId },
      data: {
        status: version.letter.draft ? "draft" : remainingVersion ? "frozen" : "empty",
      },
    });

    return {
      letterId: version.letterId,
      versionId,
    };
  });
}

export async function deleteEndorsementLocal(
  db: AssetDb,
  endorsementId: string,
): Promise<EndorsementDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const endorsement = await tx.endorsement.findUnique({
      where: { id: endorsementId },
      include: {
        letterVersion: {
          select: { id: true, letterId: true },
        },
      },
    });

    if (!endorsement) {
      return null;
    }

    await tx.endorsement.delete({
      where: { id: endorsementId },
    });

    if (endorsement.signatureRequestId) {
      await tx.signatureRequest.updateMany({
        where: {
          id: endorsement.signatureRequestId,
          status: "endorsed",
        },
        data: { status: "pending" },
      });
    }

    return {
      letterId: endorsement.letterVersion.letterId,
      versionId: endorsement.letterVersion.id,
      endorsementId,
    };
  });
}

export async function deleteSignatureRequestLocal(
  db: AssetDb,
  requestId: string,
): Promise<SignatureRequestDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const request = await tx.signatureRequest.findUnique({
      where: { id: requestId },
      include: {
        endorsement: {
          select: { id: true },
        },
        letterVersion: {
          select: { id: true, letterId: true },
        },
      },
    });

    if (!request) {
      return null;
    }

    if (request.endorsement) {
      await tx.endorsement.update({
        where: { id: request.endorsement.id },
        data: { signatureRequestId: null },
      });
    }

    await tx.signatureRequest.delete({
      where: { id: requestId },
    });

    return {
      letterId: request.letterVersion.letterId,
      versionId: request.letterVersion.id,
      requestId,
    };
  });
}

export async function deleteExportRecordLocal(
  db: AssetDb,
  exportRecordId: string,
): Promise<ExportRecordDeleteResult | null> {
  return db.$transaction(async (tx) => {
    const exportRecord = await tx.exportRecord.findUnique({
      where: { id: exportRecordId },
      include: {
        letterVersion: {
          select: { id: true, letterId: true },
        },
      },
    });

    if (!exportRecord) {
      return null;
    }

    await tx.exportRecord.delete({
      where: { id: exportRecordId },
    });

    return {
      letterId: exportRecord.letterVersion.letterId,
      versionId: exportRecord.letterVersion.id,
      exportRecordId,
    };
  });
}
