import type { ExportInput } from "@/lib/export/types";
import { formatProvenanceFooter } from "@/lib/export/provenance";

export async function generatePdfExport(input: ExportInput) {
  const html = renderExportHtml(input);

  return {
    format: "pdf" as const,
    status: "placeholder",
    note: "Playwright PDF rendering boundary is defined, but browser wiring is deferred for the MVP foundation.",
    html,
  };
}

export function renderExportHtml(input: ExportInput) {
  const endorsements = input.endorsements
    .map(
      (endorsement) =>
        `<li><strong>${endorsement.fullName}</strong>, ${endorsement.roleTitle}<br />${endorsement.relationship}<br />Signed ${endorsement.signedAt}. Valid until ${endorsement.endorsementExpiresAt}. Status: ${endorsement.status}.</li>`,
    )
    .join("");

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${input.title}</title>
  </head>
  <body>
    <article>
      <h1>${input.title}</h1>
      <p><strong>Candidate:</strong> ${input.candidateName}</p>
      <pre style="white-space: pre-wrap; font-family: serif;">${input.content}</pre>
      <h2>Endorsements</h2>
      <ul>${endorsements}</ul>
      <footer>${formatProvenanceFooter(input.provenance)}</footer>
    </article>
  </body>
</html>`;
}
