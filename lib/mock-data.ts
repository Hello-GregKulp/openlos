import { createContentHash } from "@/lib/hash";

export const project = {
  name: "OpenLOS",
  meaning: "Open Letter of Support",
  githubUrl: "https://github.com/placeholder/openlos",
  license: "Apache-2.0",
  copyright: "Copyright 2026 Gregory Kulp",
};

const letterContent = `To the reviewer,

I am asking for consideration of Gregory Kulp's work through a reusable, frozen letter of support. This statement summarizes a consistent professional record: careful systems thinking, clear written communication, pragmatic technical judgment, and a habit of leaving projects easier to operate than they were found.

Gregory's work is strongest where trust, implementation detail, and product clarity meet. He can translate ambiguous operational needs into durable software foundations, document tradeoffs in plain language, and collaborate with people who need systems to be understandable instead of merely impressive.

This letter is intended to be reviewed as a fixed artifact. Endorsers are not being asked to write a custom recommendation from scratch. They are being asked whether this specific version matches their experience of Gregory's professional work.

Respectfully,
Gregory Kulp`;

const contentHash = createContentHash(letterContent);

export const mockLetter = {
  id: "letter_gregory_support",
  title: "Professional Support Letter",
  candidateName: "Gregory Kulp",
  status: "frozen",
  createdAt: "2026-05-22T14:10:00.000Z",
  updatedAt: "2026-05-22T18:12:00.000Z",
  draft: {
    id: "draft_gregory_support",
    content: letterContent,
    updatedAt: "2026-05-22T18:12:00.000Z",
  },
  latestVersion: {
    id: "version_gregory_support_v1",
    versionNumber: 1,
    contentSnapshot: letterContent,
    contentHash,
    frozenAt: "2026-05-22T18:19:58.000Z",
    status: "frozen",
  },
};

export const mockSignatureRequests = [
  {
    id: "request_ava",
    email: "ava.morris@example.com",
    token: "sample-review-token",
    status: "pending",
    sentAt: "2026-05-22T18:24:00.000Z",
    expiresAt: "2026-06-21T18:24:00.000Z",
  },
  {
    id: "request_miles",
    email: "miles.chen@example.com",
    token: "sample-signed-token",
    status: "endorsed",
    sentAt: "2026-05-22T18:28:00.000Z",
    expiresAt: "2026-06-21T18:28:00.000Z",
  },
];

export const mockEndorsements = [
  {
    id: "endorsement_miles",
    fullName: "Miles Chen",
    roleTitle: "Principal Engineer",
    relationship: "Worked with Gregory on local-first workflow and compliance tooling.",
    contactInfo: "miles.chen@example.com",
    signatureType: "typed",
    signatureValue: "Miles Chen",
    endorsementExpiresAt: "2027-05-22T18:30:00.000Z",
    signedAt: "2026-05-22T18:30:00.000Z",
    status: "active",
  },
  {
    id: "endorsement_archived",
    fullName: "Jordan Lee",
    roleTitle: "Product Lead",
    relationship: "Previously collaborated on documentation and trust workflows.",
    contactInfo: "",
    signatureType: "typed",
    signatureValue: "Jordan Lee",
    endorsementExpiresAt: "2026-04-15T12:00:00.000Z",
    signedAt: "2025-04-15T12:00:00.000Z",
    status: "expired",
  },
];

export const provenanceFields = {
  projectName: project.name,
  githubUrl: project.githubUrl,
  license: project.license,
  copyright: project.copyright,
  letterVersion: `v${mockLetter.latestVersion.versionNumber}`,
  frozenTimestamp: mockLetter.latestVersion.frozenAt,
  contentHash: mockLetter.latestVersion.contentHash,
  generationTimestamp: "2026-05-22T19:00:00.000Z",
};

export function findLetter() {
  return mockLetter;
}

export function findVersion() {
  return mockLetter.latestVersion;
}

export function findSignatureRequestByToken(token: string) {
  return mockSignatureRequests.find((request) => request.token === token) ?? mockSignatureRequests[0];
}
