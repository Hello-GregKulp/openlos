type EndorsementRequestEmail = {
  candidateName: string;
  supporterEmail: string;
  reviewUrl: string;
  versionNumber: number;
  contentHash: string;
  requestExpiresAt: string;
  message?: string;
};

export function endorsementRequestSubject(candidateName: string) {
  return candidateName + " requested your endorsement";
}

export function endorsementRequestText({
  candidateName,
  supporterEmail,
  reviewUrl,
  versionNumber,
  contentHash,
  requestExpiresAt,
  message,
}: EndorsementRequestEmail) {
  const candidateNote = message ? "Candidate note:\n" + message + "\n\n" : "";

  return [
    "Hello,",
    "",
    candidateName + " has asked you to review a frozen OpenLOS letter of support.",
    "",
    "You are not being asked to write a recommendation from scratch. You are being asked whether you stand behind one specific frozen version of the letter.",
    "",
    "The request link expires after 3 months: " + requestExpiresAt + ".",
    "",
    "If you endorse it, you control how long your endorsement remains valid. OpenLOS defaults to 3 months from signing, and accepts any duration from 14 days to 1 year.",
    "",
    candidateNote + "Review link:",
    reviewUrl,
    "",
    "Version: v" + versionNumber,
    "Content hash: " + contentHash,
    "Recipient: " + supporterEmail,
    "",
    "If the statement does not match your experience, you can simply decline or let the request expire.",
    "",
    "OpenLOS records endorsements as attestations against a fixed version. It does not claim legal e-signature compliance.",
  ].join("\n");
}

export function endorsementRequestHtml(input: EndorsementRequestEmail) {
  const text = endorsementRequestText(input)
    .split("\n")
    .map((line) => "<p>" + (escapeHtml(line) || "&nbsp;") + "</p>")
    .join("");

  return '<main style="font-family: ui-sans-serif, system-ui, sans-serif; color: #171717; line-height: 1.5;">' + text + "</main>";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
