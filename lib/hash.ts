import { createHash } from "node:crypto";

export function createContentHash(content: string) {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export function shortHash(hash: string) {
  return hash.length > 16 ? `${hash.slice(0, 16)}...` : hash;
}
