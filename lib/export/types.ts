export type ProvenanceMetadata = {
  projectName: string;
  sourceUrl: string;
  githubUrl: string;
  license: string;
  copyright: string;
  letterId: string;
  versionId: string;
  letterVersion: string;
  frozenTimestamp: string;
  contentHash: string;
  generationTimestamp: string;
};

export type ExportEndorsement = {
  id?: string;
  fullName: string;
  roleTitle: string;
  relationship: string;
  signedAt: string;
  signedAtLabel?: string;
  endorsementExpiresAt: string;
  endorsementExpiresAtLabel?: string;
  status: string;
  signatureType: "typed" | "drawn" | "uploaded" | string;
  signatureValue: string;
};

export type ExportInput = {
  letterId: string;
  versionId: string;
  title: string;
  candidateName: string;
  content: string;
  versionNumber: number;
  frozenAt: string;
  contentHash: string;
  endorsements: ExportEndorsement[];
  provenance: ProvenanceMetadata;
};
