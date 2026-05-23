-- Add draft lineage back to the frozen version snapshot a draft was derived from.
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_LetterDraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "letterId" TEXT NOT NULL,
    "sourceVersionId" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LetterDraft_letterId_fkey" FOREIGN KEY ("letterId") REFERENCES "Letter" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LetterDraft_sourceVersionId_fkey" FOREIGN KEY ("sourceVersionId") REFERENCES "LetterVersion" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "new_LetterDraft" ("id", "letterId", "content", "createdAt", "updatedAt")
SELECT "id", "letterId", "content", "createdAt", "updatedAt" FROM "LetterDraft";

DROP TABLE "LetterDraft";
ALTER TABLE "new_LetterDraft" RENAME TO "LetterDraft";

CREATE UNIQUE INDEX "LetterDraft_letterId_key" ON "LetterDraft"("letterId");
CREATE INDEX "LetterDraft_sourceVersionId_idx" ON "LetterDraft"("sourceVersionId");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
