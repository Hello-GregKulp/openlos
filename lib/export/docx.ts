import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  convertInchesToTwip,
} from "docx";

import { formatDate, formatDateTime } from "@/lib/dates";
import {
  chunkEndorsements,
  getSignatureDisplay,
  signatureDataUrlToBytes,
} from "@/lib/export/rendering";
import type { ExportEndorsement, ExportInput, ProvenanceMetadata } from "@/lib/export/types";

const tableColumnWidths = [16, 15, 22, 11, 11, 9, 16];

export async function generateDocxExport(input: ExportInput) {
  const document = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Arial",
            size: 22,
            color: "171717",
          },
          paragraph: {
            spacing: { after: 160 },
          },
        },
      },
      paragraphStyles: [
        {
          id: "SerifBody",
          name: "Serif Body",
          basedOn: "Normal",
          run: {
            font: "Georgia",
            size: 24,
            color: "262626",
          },
          paragraph: {
            spacing: { after: 220 },
          },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(0.78),
              right: convertInchesToTwip(0.82),
              bottom: convertInchesToTwip(0.72),
              left: convertInchesToTwip(0.82),
            },
          },
        },
        footers: {
          default: buildFooter(input.provenance),
        },
        children: [
          ...buildLetterPage(input),
          new Paragraph({ children: [new PageBreak()] }),
          ...buildEndorsementPages(input),
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
}

function buildLetterPage(input: ExportInput) {
  return [
    new Paragraph({
      children: [new TextRun({ text: input.title, color: "737373", size: 18 })],
      spacing: { after: 180 },
    }),
    new Paragraph({
      text: "Letter of Support",
      heading: HeadingLevel.TITLE,
      spacing: { after: 360 },
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: quietBorders(),
      rows: [
        new TableRow({
          children: [
            metaCell("Candidate", input.candidateName),
            metaCell("Date", formatDate(input.frozenAt)),
          ],
        }),
        new TableRow({
          children: [
            metaCell("Frozen version", "v" + input.versionNumber),
            metaCell("Frozen timestamp", formatDateTime(input.frozenAt)),
          ],
        }),
      ],
    }),
    spacer(300),
    ...letterContentParagraphs(input.content),
    spacer(260),
    new Paragraph({
      children: [
        new TextRun({
          text: "Endorsements associated with this frozen version appear on the following page.",
          color: "525252",
          size: 20,
        }),
      ],
      border: {
        top: { color: "D4D4D4", space: 12, style: BorderStyle.SINGLE, size: 4 },
      },
      spacing: { before: 200, after: 100 },
    }),
  ];
}

function buildEndorsementPages(input: ExportInput) {
  const chunks = chunkEndorsements(input.endorsements);

  return chunks.flatMap((endorsements, index) => [
    ...(index > 0 ? [new Paragraph({ children: [new PageBreak()] })] : []),
    new Paragraph({
      text: "Endorsements",
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 140 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text:
            "Supporters below endorsed frozen v" +
            input.versionNumber +
            ". Endorsement status reflects the validity date recorded with each endorsement.",
          color: "525252",
          size: 20,
        }),
      ],
      spacing: { after: 260 },
    }),
    endorsements.length ? buildEndorsementTable(endorsements) : emptyEndorsementParagraph(),
  ]);
}

function buildEndorsementTable(endorsements: ExportEndorsement[]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell("Supporter", tableColumnWidths[0]),
          headerCell("Role/title", tableColumnWidths[1]),
          headerCell("Relationship", tableColumnWidths[2]),
          headerCell("Signed", tableColumnWidths[3]),
          headerCell("Valid through", tableColumnWidths[4]),
          headerCell("Status", tableColumnWidths[5]),
          headerCell("Signature", tableColumnWidths[6]),
        ],
      }),
      ...endorsements.map((endorsement) =>
        new TableRow({
          cantSplit: true,
          children: [
            bodyCell(endorsement.fullName, tableColumnWidths[0], true),
            bodyCell(endorsement.roleTitle, tableColumnWidths[1]),
            bodyCell(endorsement.relationship, tableColumnWidths[2]),
            bodyCell(endorsement.signedAtLabel ?? formatDate(endorsement.signedAt), tableColumnWidths[3]),
            bodyCell(
              endorsement.endorsementExpiresAtLabel ?? formatDate(endorsement.endorsementExpiresAt),
              tableColumnWidths[4],
            ),
            bodyCell(endorsement.status, tableColumnWidths[5]),
            signatureCell(endorsement, tableColumnWidths[6]),
          ],
        }),
      ),
    ],
  });
}

function buildFooter(metadata: ProvenanceMetadata) {
  const prefix = [
    metadata.projectName,
    `Source URL: ${metadata.sourceUrl}`,
    metadata.license,
    metadata.copyright,
    `Frozen version: ${metadata.letterVersion}`,
    `Frozen: ${metadata.frozenTimestamp}`,
    `Hash: ${metadata.contentHash}`,
    `Generated: ${metadata.generationTimestamp}`,
    "Page: ",
  ].join(" | ");

  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({ text: prefix, color: "737373", size: 14 }),
          new TextRun({ children: [PageNumber.CURRENT], color: "737373", size: 14 }),
          new TextRun({ text: " of ", color: "737373", size: 14 }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], color: "737373", size: 14 }),
        ],
      }),
    ],
  });
}

function letterContentParagraphs(content: string) {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((value) => value.trim())
    .filter(Boolean);

  return paragraphs.length
    ? paragraphs.map(
        (paragraph) =>
          new Paragraph({
            children: paragraph.split("\n").flatMap((line, index) =>
              index === 0
                ? [new TextRun({ text: line })]
                : [new TextRun({ break: 1 }), new TextRun({ text: line })],
            ),
            style: "SerifBody",
          }),
      )
    : [new Paragraph({ text: " ", style: "SerifBody" })];
}

function metaCell(label: string, value: string) {
  return new TableCell({
    borders: quietCellBorders(),
    children: [
      new Paragraph({
        children: [new TextRun({ text: label.toUpperCase(), color: "737373", size: 16 })],
        spacing: { after: 40 },
      }),
      new Paragraph({ children: [new TextRun({ text: value, size: 20 })] }),
    ],
  });
}

function headerCell(text: string, width: number) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    shading: { fill: "F5F5F4" },
    children: [
      new Paragraph({
        children: [new TextRun({ text: text.toUpperCase(), bold: true, color: "525252", size: 14 })],
      }),
    ],
  });
}

function bodyCell(text: string, width: number, bold = false) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    margins: { top: 120, bottom: 120, left: 90, right: 90 },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold, size: 16, color: "262626" })],
      }),
    ],
  });
}

function signatureCell(endorsement: ExportEndorsement, width: number) {
  const signature = getSignatureDisplay(endorsement);
  const image = signature.kind === "image" ? signatureDataUrlToBytes(signature.value) : null;

  if (image && (image.type === "png" || image.type === "jpg")) {
    return new TableCell({
      width: { size: width, type: WidthType.PERCENTAGE },
      margins: { top: 100, bottom: 100, left: 90, right: 90 },
      children: [
        new Paragraph({
          children: [
            new ImageRun({
              type: image.type,
              data: Buffer.from(image.base64, "base64"),
              transformation: { width: 120, height: 45 },
            }),
          ],
        }),
      ],
    });
  }

  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    margins: { top: 120, bottom: 120, left: 90, right: 90 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: signature.value,
            italics: true,
            font: "Georgia",
            size: 20,
            color: "171717",
          }),
        ],
      }),
    ],
  });
}

function emptyEndorsementParagraph() {
  return new Paragraph({
    children: [new TextRun({ text: "No endorsements recorded for this frozen version.", color: "525252" })],
  });
}

function spacer(after: number) {
  return new Paragraph({ text: "", spacing: { after } });
}

function quietBorders() {
  return {
    top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  };
}

function quietCellBorders() {
  return {
    top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  };
}
