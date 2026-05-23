import type { ExportEndorsement } from "@/lib/export/types";

export const ENDORSEMENTS_PER_EXPORT_PAGE = 8;

export type SignatureImageData = {
  type: "png" | "jpg" | "webp";
  base64: string;
};

export type SignatureDisplay =
  | { kind: "typed"; value: string; label: string }
  | { kind: "image"; value: string; label: string }
  | { kind: "missing"; value: string; label: string };

export function chunkEndorsements(
  endorsements: ExportEndorsement[],
  perPage = ENDORSEMENTS_PER_EXPORT_PAGE,
) {
  if (!endorsements.length) {
    return [[]] as ExportEndorsement[][];
  }

  const chunks: ExportEndorsement[][] = [];

  for (let index = 0; index < endorsements.length; index += perPage) {
    chunks.push(endorsements.slice(index, index + perPage));
  }

  return chunks;
}

export function getExportPageCount(endorsementCount: number) {
  return 1 + Math.max(1, Math.ceil(endorsementCount / ENDORSEMENTS_PER_EXPORT_PAGE));
}

export function getSignatureDisplay(endorsement: ExportEndorsement): SignatureDisplay {
  if (endorsement.signatureType === "typed") {
    return {
      kind: "typed",
      value: endorsement.signatureValue || endorsement.fullName,
      label: "Typed signature",
    };
  }

  if (isImageSignature(endorsement.signatureValue)) {
    return {
      kind: "image",
      value: endorsement.signatureValue,
      label: endorsement.signatureType === "uploaded" ? "Uploaded signature" : "Drawn signature",
    };
  }

  return {
    kind: "missing",
    value: "Signature on file",
    label: "Signature",
  };
}

export function isImageSignature(value: string) {
  return /^data:image\/(png|jpe?g|webp);base64,/i.test(value);
}

export function signatureDataUrlToBytes(value: string): SignatureImageData | null {
  const match = /^data:image\/(png|jpe?g|webp);base64,(.+)$/i.exec(value);

  if (!match) {
    return null;
  }

  const rawType = match[1].toLowerCase();
  const type: SignatureImageData["type"] = rawType === "jpeg" ? "jpg" : (rawType as SignatureImageData["type"]);

  return {
    type,
    base64: match[2],
  };
}
