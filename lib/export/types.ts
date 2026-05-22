export type ProvenanceMetadata = {
  projectName: string;
  githubUrl: string;
  license: string;
  copyright: string;
  letterVersion: string;
  frozenTimestamp: string;
  contentHash: string;
  generationTimestamp: string;
};

export type ExportInput = {
  title: string;
  candidateName: string;
  content: string;
  endorsements: Array<{
    fullName: string;
    roleTitle: string;
    relationship: string;
    signedAt: string;
    endorsementExpiresAt: string;
    status: string;
  }>;
  provenance: ProvenanceMetadata;
};
