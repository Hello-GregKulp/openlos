type EndorsementRequestEmail = {
  candidateName: string;
  signerEmail: string;
  reviewUrl: string;
  versionNumber: number;
  contentHash: string;
};

export function endorsementRequestSubject(candidateName: string) {
  return `${candidateName} requested your endorsement`;
}

export function endorsementRequestText({
  candidateName,
  signerEmail,
  reviewUrl,
  versionNumber,
  contentHash,
}: EndorsementRequestEmail) {
  return `Hello,

${candidateName} has asked you to review a frozen OpenLOS letter of support.

You are not being asked to write a recommendation from scratch. You are being asked whether you stand behind one specific frozen version of the letter.

Review link:
${reviewUrl}

Version: v${versionNumber}
Content hash: ${contentHash}
Recipient: ${signerEmail}

If the statement does not match your experience, you can simply decline or let the request expire.

OpenLOS records endorsements as attestations against a fixed version. It does not claim legal e-signature compliance.`;
}

export function endorsementRequestHtml(input: EndorsementRequestEmail) {
  const text = endorsementRequestText(input)
    .split("\n")
    .map((line) => `<p>${line || "&nbsp;"}</p>`)
    .join("");

  return `<main style="font-family: ui-sans-serif, system-ui, sans-serif; color: #171717; line-height: 1.5;">${text}</main>`;
}
