import { Document, Packer, Paragraph, TextRun } from "docx";

import type { ExportInput } from "@/lib/export/types";
import { formatProvenanceFooter } from "@/lib/export/provenance";

export async function generateDocxExport(input: ExportInput) {
  const document = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            children: [new TextRun({ text: input.title, bold: true, size: 32 })],
          }),
          new Paragraph(`Candidate: ${input.candidateName}`),
          ...input.content.split("\n").map((line) => new Paragraph(line)),
          new Paragraph({
            children: [new TextRun({ text: "Endorsements", bold: true })],
          }),
          ...input.endorsements.map(
            (endorsement) =>
              new Paragraph(
                `${endorsement.fullName}, ${endorsement.roleTitle}. ${endorsement.relationship}. Signed ${endorsement.signedAt}. Valid until ${endorsement.endorsementExpiresAt}. Status: ${endorsement.status}.`,
              ),
          ),
          new Paragraph({
            children: [
              new TextRun({
                text: formatProvenanceFooter(input.provenance),
                size: 16,
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
}
