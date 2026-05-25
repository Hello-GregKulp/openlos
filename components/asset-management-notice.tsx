const successMessages: Record<string, string> = {
  letter:
    "Deleted the local OpenLOS record for this letter. Previously exported or shared PDF/DOCX files were not affected.",
  draft:
    "Deleted the local draft. Prior frozen versions and exported/shared documents were not affected.",
  version:
    "Deleted the frozen version locally, including its requests, endorsements, and export records. Previously exported/shared documents were not affected.",
  endorsement:
    "Removed the endorsement from this local OpenLOS instance. Previously exported/shared documents were not affected.",
  request:
    "Deleted the local signature request record. Existing endorsements and exported/shared documents were not affected.",
  export:
    "Deleted the local export record. Previously exported or shared PDF/DOCX files were not affected.",
};

const errorMessages: Record<string, string> = {
  "missing-letter": "The local letter record was not found.",
  "missing-draft": "The local draft record was not found.",
  "missing-version": "The local frozen version was not found.",
  "missing-endorsement": "The local endorsement was not found.",
  "missing-request": "The local signature request was not found.",
  "missing-export": "The local export record was not found.",
};

export function AssetManagementNotice({
  deleted,
  error,
  className = "",
}: {
  deleted?: string;
  error?: string;
  className?: string;
}) {
  const success = deleted ? successMessages[deleted] : undefined;
  const failure = error ? errorMessages[error] : undefined;

  if (!success && !failure) {
    return null;
  }

  return (
    <p
      className={
        className +
        " rounded-lg border p-3 text-sm " +
        (failure
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "bg-muted/30 text-muted-foreground")
      }
      aria-live="polite"
    >
      {failure ?? success}
    </p>
  );
}
