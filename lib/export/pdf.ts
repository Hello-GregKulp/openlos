import { formatDate, formatDateTime } from "@/lib/dates";
import { formatProvenanceFooter } from "@/lib/export/provenance";
import {
  chunkEndorsements,
  getExportPageCount,
  getSignatureDisplay,
} from "@/lib/export/rendering";
import type { ExportEndorsement, ExportInput } from "@/lib/export/types";

export function renderExportHtml(input: ExportInput) {
  const endorsementPages = chunkEndorsements(input.endorsements);
  const totalPages = getExportPageCount(input.endorsements.length);

  return (
    "<!doctype html>" +
    "<html><head><meta charset=\"utf-8\" />" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />" +
    "<title>Letter of Support - " +
    escapeHtml(input.candidateName) +
    "</title>" +
    "<style>" +
    "@page{size:letter;margin:0;}" +
    "*{box-sizing:border-box;}" +
    "body{margin:0;background:#f5f5f4;color:#171717;font-family:Arial,Helvetica,sans-serif;}" +
    ".page{width:8.5in;min-height:11in;margin:24px auto;background:#fff;padding:.78in .82in;box-shadow:0 18px 50px rgba(15,23,42,.12);display:flex;flex-direction:column;page-break-after:always;}" +
    ".page:last-child{page-break-after:auto;}" +
    ".letter-header{border-bottom:1px solid #d4d4d4;padding-bottom:28px;}" +
    ".kicker{font-size:11px;letter-spacing:0;text-transform:uppercase;color:#737373;margin:0 0 16px;}" +
    "h1{font-family:Georgia,Cambria,'Times New Roman',serif;font-size:36px;line-height:1.15;margin:0;color:#171717;}" +
    "h2{font-family:Georgia,Cambria,'Times New Roman',serif;font-size:28px;line-height:1.2;margin:0;color:#171717;}" +
    ".meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 28px;margin-top:28px;font-size:13px;}" +
    ".meta-label{display:block;color:#737373;text-transform:uppercase;font-size:10px;margin-bottom:4px;}" +
    ".content{max-width:6.5in;white-space:pre-wrap;font-family:Georgia,Cambria,'Times New Roman',serif;font-size:16px;line-height:1.72;color:#262626;padding:40px 0;flex:1;}" +
    ".note{border-top:1px solid #d4d4d4;padding-top:18px;margin:0 0 24px;color:#525252;font-size:13px;line-height:1.55;}" +
    ".subtle{color:#525252;font-size:13px;line-height:1.55;max-width:6.5in;margin:12px 0 0;}" +
    "table{border-collapse:collapse;width:100%;font-size:11px;line-height:1.45;table-layout:fixed;}" +
    "thead{display:table-header-group;}" +
    "th{border-bottom:1px solid #a3a3a3;color:#525252;text-transform:uppercase;font-size:9px;font-weight:600;text-align:left;padding:8px 7px;}" +
    "td{border-bottom:1px solid #e5e5e5;vertical-align:top;padding:12px 7px;word-wrap:break-word;}" +
    ".status{font-weight:600;text-transform:capitalize;}" +
    ".signature-text{font-family:Georgia,Cambria,'Times New Roman',serif;font-size:18px;font-style:italic;color:#171717;}" +
    ".signature-image{display:block;max-width:130px;max-height:54px;object-fit:contain;}" +
    ".endorsement-wrap{padding:28px 0;flex:1;}" +
    ".empty{border:1px solid #e5e5e5;background:#fafafa;padding:16px;color:#525252;font-size:13px;}" +
    "footer{border-top:1px solid #d4d4d4;padding-top:12px;color:#737373;font-size:8.5px;line-height:1.45;word-break:break-word;}" +
    "@media print{body{background:#fff}.page{margin:0;box-shadow:none;width:8.5in;min-height:11in}.print-hidden{display:none}}" +
    "</style></head><body>" +
    renderLetterPage(input, totalPages) +
    endorsementPages
      .map((endorsements, index) => renderEndorsementsPage(input, endorsements, index + 2, totalPages))
      .join("") +
    "</body></html>"
  );
}

function renderLetterPage(input: ExportInput, totalPages: number) {
  return (
    "<article class=\"page\">" +
    "<header class=\"letter-header\">" +
    "<p class=\"kicker\">" +
    escapeHtml(input.title) +
    "</p>" +
    "<h1>Letter of Support</h1>" +
    "<div class=\"meta-grid\">" +
    renderMeta("Candidate", input.candidateName) +
    renderMeta("Date", formatDate(input.frozenAt)) +
    renderMeta("Frozen version", "v" + input.versionNumber) +
    renderMeta("Frozen timestamp", formatDateTime(input.frozenAt)) +
    "</div></header>" +
    "<section class=\"content\">" +
    escapeHtml(input.content) +
    "</section>" +
    "<p class=\"note\">Endorsements associated with this frozen version appear on the following page.</p>" +
    renderFooter(input, 1, totalPages) +
    "</article>"
  );
}

function renderEndorsementsPage(
  input: ExportInput,
  endorsements: ExportEndorsement[],
  pageNumber: number,
  totalPages: number,
) {
  return (
    "<article class=\"page\">" +
    "<header class=\"letter-header\">" +
    "<h2>Endorsements</h2>" +
    "<p class=\"subtle\">Supporters below endorsed frozen v" +
    input.versionNumber +
    ". Endorsement status reflects the validity date recorded with each endorsement.</p>" +
    "</header>" +
    "<section class=\"endorsement-wrap\">" +
    renderEndorsementTable(endorsements) +
    "</section>" +
    renderFooter(input, pageNumber, totalPages) +
    "</article>"
  );
}

function renderEndorsementTable(endorsements: ExportEndorsement[]) {
  if (!endorsements.length) {
    return "<p class=\"empty\">No endorsements recorded for this frozen version.</p>";
  }

  return (
    "<table><thead><tr>" +
    "<th style=\"width:16%\">Supporter</th>" +
    "<th style=\"width:15%\">Role/title</th>" +
    "<th style=\"width:22%\">Relationship</th>" +
    "<th style=\"width:11%\">Signed</th>" +
    "<th style=\"width:11%\">Valid through</th>" +
    "<th style=\"width:9%\">Status</th>" +
    "<th style=\"width:16%\">Signature</th>" +
    "</tr></thead><tbody>" +
    endorsements.map(renderEndorsementRow).join("") +
    "</tbody></table>"
  );
}

function renderEndorsementRow(endorsement: ExportEndorsement) {
  return (
    "<tr>" +
    "<td><strong>" +
    escapeHtml(endorsement.fullName) +
    "</strong></td>" +
    "<td>" +
    escapeHtml(endorsement.roleTitle) +
    "</td>" +
    "<td>" +
    escapeHtml(endorsement.relationship) +
    "</td>" +
    "<td>" +
    escapeHtml(endorsement.signedAtLabel ?? formatDate(endorsement.signedAt)) +
    "</td>" +
    "<td>" +
    escapeHtml(endorsement.endorsementExpiresAtLabel ?? formatDate(endorsement.endorsementExpiresAt)) +
    "</td>" +
    "<td class=\"status\">" +
    escapeHtml(endorsement.status) +
    "</td>" +
    "<td>" +
    renderSignature(endorsement) +
    "</td>" +
    "</tr>"
  );
}

function renderSignature(endorsement: ExportEndorsement) {
  const signature = getSignatureDisplay(endorsement);

  if (signature.kind === "image") {
    return (
      "<img class=\"signature-image\" alt=\"" +
      escapeHtml(signature.label + " for " + endorsement.fullName) +
      "\" src=\"" +
      escapeHtml(signature.value) +
      "\" />"
    );
  }

  return "<span class=\"signature-text\">" + escapeHtml(signature.value) + "</span>";
}

function renderMeta(label: string, value: string) {
  return (
    "<div><span class=\"meta-label\">" +
    escapeHtml(label) +
    "</span>" +
    escapeHtml(value) +
    "</div>"
  );
}

function renderFooter(input: ExportInput, pageNumber: number, totalPages: number) {
  return (
    "<footer>" +
    escapeHtml(formatProvenanceFooter(input.provenance, { pageNumber, totalPages })) +
    "</footer>"
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
