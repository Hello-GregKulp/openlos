import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";

const testDir = mkdtempSync(path.join(tmpdir(), "openlos-lineage-"));
const databasePath = path.join(testDir, "openlos.db");
process.env.DATABASE_URL = `file:${databasePath}`;

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
await applyMigrations();

after(async () => {
  await prisma.$disconnect();
  rmSync(testDir, { recursive: true, force: true });
});

test("letters, frozen versions, endorsements, and exports stay scoped independently", async () => {
  const now = new Date("2026-05-22T12:00:00.000Z");
  const letterA = await prisma.letter.create({
    data: {
      title: "Platform Letter",
      candidateName: "Gregory Kulp",
      draft: { create: { content: "A draft v1" } },
    },
    include: { draft: true },
  });
  const letterB = await prisma.letter.create({
    data: {
      title: "Research Letter",
      candidateName: "Ada Lovelace",
      draft: { create: { content: "B draft v1" } },
    },
    include: { draft: true },
  });

  const versionA1 = await prisma.letterVersion.create({
    data: {
      letterId: letterA.id,
      versionNumber: 1,
      contentSnapshot: letterA.draft.content,
      contentHash: sha256(letterA.draft.content),
      frozenAt: now,
    },
  });
  const versionB1 = await prisma.letterVersion.create({
    data: {
      letterId: letterB.id,
      versionNumber: 1,
      contentSnapshot: letterB.draft.content,
      contentHash: sha256(letterB.draft.content),
      frozenAt: now,
    },
  });

  const requestA1 = await prisma.signatureRequest.create({
    data: {
      letterVersionId: versionA1.id,
      email: "supporter@example.com",
      token: randomBytes(16).toString("hex"),
      sentAt: now,
      expiresAt: new Date("2026-08-22T12:00:00.000Z"),
    },
  });
  await prisma.endorsement.create({
    data: {
      letterVersionId: versionA1.id,
      signatureRequestId: requestA1.id,
      fullName: "Casey Supporter",
      roleTitle: "Engineering Lead",
      relationship: "Worked with the candidate on platform delivery.",
      signatureType: "typed",
      signatureValue: "Casey Supporter",
      endorsementExpiresAt: new Date("2027-05-22T12:00:00.000Z"),
      signedAt: now,
    },
  });

  await prisma.$transaction([
    prisma.letterDraft.deleteMany({ where: { letterId: letterA.id } }),
    prisma.letterDraft.create({
      data: {
        letterId: letterA.id,
        sourceVersionId: versionA1.id,
        content: versionA1.contentSnapshot,
      },
    }),
  ]);

  await prisma.letterDraft.update({
    where: { letterId: letterA.id },
    data: { content: "A draft v2" },
  });
  const versionA2 = await prisma.letterVersion.create({
    data: {
      letterId: letterA.id,
      versionNumber: 2,
      contentSnapshot: "A draft v2",
      contentHash: sha256("A draft v2"),
      frozenAt: new Date("2026-05-23T12:00:00.000Z"),
    },
  });

  await prisma.exportRecord.createMany({
    data: [
      {
        letterVersionId: versionA1.id,
        format: "docx",
        generatedAt: now,
        contentHash: versionA1.contentHash,
      },
      {
        letterVersionId: versionA2.id,
        format: "docx",
        generatedAt: new Date("2026-05-23T12:00:00.000Z"),
        contentHash: versionA2.contentHash,
      },
    ],
  });

  const reopenedA = await prisma.letter.findUniqueOrThrow({
    where: { id: letterA.id },
    include: {
      draft: { include: { sourceVersion: true } },
      versions: {
        orderBy: { versionNumber: "asc" },
        include: { endorsements: true, exports: true },
      },
    },
  });
  const reopenedB = await prisma.letter.findUniqueOrThrow({
    where: { id: letterB.id },
    include: {
      draft: true,
      versions: { include: { endorsements: true, exports: true } },
    },
  });

  assert.equal(reopenedA.draft.content, "A draft v2");
  assert.equal(reopenedA.draft.sourceVersionId, versionA1.id);
  assert.equal(reopenedA.draft.sourceVersion.contentSnapshot, "A draft v1");
  assert.equal(reopenedA.versions[0].contentSnapshot, "A draft v1");
  assert.equal(reopenedA.versions[0].endorsements.length, 1);
  assert.equal(reopenedA.versions[1].contentSnapshot, "A draft v2");
  assert.equal(reopenedA.versions[1].endorsements.length, 0);
  assert.equal(reopenedA.versions[0].exports.length, 1);
  assert.equal(reopenedA.versions[1].exports.length, 1);

  assert.equal(reopenedB.draft.content, "B draft v1");
  assert.equal(reopenedB.versions.length, 1);
  assert.equal(reopenedB.versions[0].id, versionB1.id);
  assert.equal(reopenedB.versions[0].contentSnapshot, "B draft v1");
  assert.equal(reopenedB.versions[0].endorsements.length, 0);
  assert.equal(reopenedB.versions[0].exports.length, 0);
});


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
