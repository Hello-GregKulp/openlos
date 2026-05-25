import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";

const testDir = mkdtempSync(path.join(tmpdir(), "openlos-assets-"));
const databasePath = path.join(testDir, "openlos.db");
process.env.DATABASE_URL = `file:${databasePath}`;

const require = createRequire(import.meta.url);
const {
  deleteDraftLocal,
  deleteEndorsementLocal,
  deleteFrozenVersionLocal,
  deleteLetterLocal,
  deleteSignatureRequestLocal,
} = require("/tmp/openlos-asset-tests/local-asset-management.js");

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
await applyMigrations();

after(async () => {
  await prisma.$disconnect();
  rmSync(testDir, { recursive: true, force: true });
});

test("deleting one letter removes its local asset graph without deleting another letter", async () => {
  const letterA = await createLetterBundle("Asset Letter A");
  const letterB = await createLetterBundle("Asset Letter B");

  await deleteLetterLocal(prisma, letterA.letter.id);

  assert.equal(await prisma.letter.findUnique({ where: { id: letterA.letter.id } }), null);
  assert.equal(await prisma.letterDraft.count({ where: { letterId: letterA.letter.id } }), 0);
  assert.equal(await prisma.letterVersion.count({ where: { letterId: letterA.letter.id } }), 0);
  assert.equal(await prisma.signatureRequest.count({ where: { letterVersionId: letterA.version1.id } }), 0);
  assert.equal(await prisma.endorsement.count({ where: { letterVersionId: letterA.version1.id } }), 0);
  assert.equal(await prisma.exportRecord.count({ where: { letterVersionId: letterA.version1.id } }), 0);

  assert.ok(await prisma.letter.findUnique({ where: { id: letterB.letter.id } }));
  assert.equal(await prisma.letterDraft.count({ where: { letterId: letterB.letter.id } }), 1);
  assert.equal(await prisma.letterVersion.count({ where: { letterId: letterB.letter.id } }), 2);
  assert.equal(await prisma.signatureRequest.count({ where: { letterVersionId: letterB.version1.id } }), 1);
  assert.equal(await prisma.endorsement.count({ where: { letterVersionId: letterB.version1.id } }), 1);
  assert.equal(await prisma.exportRecord.count({ where: { letterVersionId: letterB.version1.id } }), 1);
});

test("deleting a draft does not delete frozen versions or mutate the source version", async () => {
  const bundle = await createLetterBundle("Draft Deletion Letter");

  await prisma.letterDraft.update({
    where: { letterId: bundle.letter.id },
    data: {
      sourceVersionId: bundle.version1.id,
      content: "Revision from v1",
    },
  });

  await deleteDraftLocal(prisma, bundle.letter.id);

  assert.equal(await prisma.letterDraft.findUnique({ where: { letterId: bundle.letter.id } }), null);
  assert.equal(await prisma.letterVersion.count({ where: { letterId: bundle.letter.id } }), 2);

  const sourceVersion = await prisma.letterVersion.findUniqueOrThrow({
    where: { id: bundle.version1.id },
  });
  assert.equal(sourceVersion.contentSnapshot, "Asset Letter Draft Deletion Letter v1");
});

test("deleting one frozen version removes its local dependents and keeps sibling versions", async () => {
  const bundle = await createLetterBundle("Frozen Deletion Letter");

  await prisma.letterDraft.update({
    where: { letterId: bundle.letter.id },
    data: { sourceVersionId: bundle.version1.id },
  });

  await deleteFrozenVersionLocal(prisma, bundle.version1.id);

  assert.equal(await prisma.letterVersion.findUnique({ where: { id: bundle.version1.id } }), null);
  assert.ok(await prisma.letterVersion.findUnique({ where: { id: bundle.version2.id } }));
  assert.equal(await prisma.signatureRequest.count({ where: { letterVersionId: bundle.version1.id } }), 0);
  assert.equal(await prisma.endorsement.count({ where: { letterVersionId: bundle.version1.id } }), 0);
  assert.equal(await prisma.exportRecord.count({ where: { letterVersionId: bundle.version1.id } }), 0);
  assert.equal(await prisma.signatureRequest.count({ where: { letterVersionId: bundle.version2.id } }), 1);
  assert.equal(await prisma.endorsement.count({ where: { letterVersionId: bundle.version2.id } }), 1);
  assert.equal(await prisma.exportRecord.count({ where: { letterVersionId: bundle.version2.id } }), 1);

  const draft = await prisma.letterDraft.findUniqueOrThrow({
    where: { letterId: bundle.letter.id },
  });
  assert.equal(draft.sourceVersionId, null);
});

test("deleting an endorsement removes only that endorsement", async () => {
  const bundle = await createLetterBundle("Endorsement Deletion Letter");
  const second = await createRequestEndorsementAndExport(bundle.version1.id, "second");

  await deleteEndorsementLocal(prisma, bundle.endorsement1.id);

  assert.equal(await prisma.endorsement.findUnique({ where: { id: bundle.endorsement1.id } }), null);
  assert.ok(await prisma.endorsement.findUnique({ where: { id: second.endorsement.id } }));
  assert.ok(await prisma.letterVersion.findUnique({ where: { id: bundle.version1.id } }));
  assert.ok(await prisma.signatureRequest.findUnique({ where: { id: bundle.request1.id } }));
});

test("deleting a request does not delete an existing endorsement", async () => {
  const bundle = await createLetterBundle("Request Deletion Letter");

  await deleteSignatureRequestLocal(prisma, bundle.request1.id);

  assert.equal(await prisma.signatureRequest.findUnique({ where: { id: bundle.request1.id } }), null);

  const endorsement = await prisma.endorsement.findUniqueOrThrow({
    where: { id: bundle.endorsement1.id },
  });
  assert.equal(endorsement.signatureRequestId, null);
  assert.equal(endorsement.letterVersionId, bundle.version1.id);
});

test("exported document warning language is present in UI and docs", () => {
  const dialogSource = readFileSync(
    path.join(process.cwd(), "components/local-asset-delete-dialog.tsx"),
    "utf8",
  );
  const readme = readFileSync(path.join(process.cwd(), "README.md"), "utf8");

  assert.ok(
    dialogSource.includes(
      "This deletes the local OpenLOS record for this letter and related versions, requests, endorsements, and export records. Previously exported or shared PDF/DOCX files are not affected.",
    ),
  );
  assert.ok(
    dialogSource.includes(
      "This deletes this frozen version from your local OpenLOS archive, including requests, endorsements, and export records attached to it. Previously exported/shared documents are not affected.",
    ),
  );
  assert.ok(
    dialogSource.includes(
      "This removes this endorsement from this local OpenLOS instance. Previously exported/shared documents are not affected.",
    ),
  );
  assert.match(readme, /local-first deletion is not global revocation/i);
});

async function createLetterBundle(name) {
  const now = new Date("2026-05-25T12:00:00.000Z");
  const letter = await prisma.letter.create({
    data: {
      title: name,
      candidateName: "Casey Candidate",
      draft: { create: { content: `Asset Letter ${name} draft` } },
    },
  });
  const version1 = await createVersion(letter.id, 1, `Asset Letter ${name} v1`, now);
  const version2 = await createVersion(
    letter.id,
    2,
    `Asset Letter ${name} v2`,
    new Date("2026-05-26T12:00:00.000Z"),
  );
  const first = await createRequestEndorsementAndExport(version1.id, `${name}-v1`);
  await createRequestEndorsementAndExport(version2.id, `${name}-v2`);

  return {
    letter,
    version1,
    version2,
    request1: first.request,
    endorsement1: first.endorsement,
  };
}

async function createVersion(letterId, versionNumber, content, frozenAt) {
  return prisma.letterVersion.create({
    data: {
      letterId,
      versionNumber,
      contentSnapshot: content,
      contentHash: sha256(content),
      frozenAt,
    },
  });
}

async function createRequestEndorsementAndExport(versionId, label) {
  const now = new Date("2026-05-25T12:00:00.000Z");
  const version = await prisma.letterVersion.findUniqueOrThrow({
    where: { id: versionId },
  });
  const request = await prisma.signatureRequest.create({
    data: {
      letterVersionId: versionId,
      email: `${slug(label)}@example.com`,
      token: randomBytes(16).toString("hex"),
      status: "endorsed",
      sentAt: now,
      expiresAt: new Date("2026-08-25T12:00:00.000Z"),
    },
  });
  const endorsement = await prisma.endorsement.create({
    data: {
      letterVersionId: versionId,
      signatureRequestId: request.id,
      fullName: `Supporter ${label}`,
      roleTitle: "Engineering Lead",
      relationship: "Worked together on public-interest software.",
      signatureType: "typed",
      signatureValue: `Supporter ${label}`,
      endorsementExpiresAt: new Date("2027-05-25T12:00:00.000Z"),
      signedAt: now,
    },
  });
  await prisma.exportRecord.create({
    data: {
      letterVersionId: versionId,
      format: "docx",
      generatedAt: now,
      contentHash: version.contentHash,
    },
  });

  return { request, endorsement };
}

async function applyMigrations() {
  const migrations = [
    "prisma/migrations/20260522190000_init/migration.sql",
    "prisma/migrations/20260522203000_add_draft_source_version/migration.sql",
    "prisma/migrations/20260523120000_add_local_settings/migration.sql",
  ];

  for (const migration of migrations) {
    const sql = readFileSync(path.join(process.cwd(), migration), "utf8");
    for (const statement of splitSqlStatements(sql)) {
      await prisma.$executeRawUnsafe(statement);
    }
  }
}

function splitSqlStatements(sql) {
  return sql
    .replace(/^--.*$/gm, "")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
