/**
 * Wildlife content hash — node-side only (validator + tests),
 * never imported by runtime UI. Canonical form: JSON with
 * sorted keys and no spaces, excluding contentHash itself.
 */
import { createHash } from "node:crypto";

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== "contentHash")
      .sort(([a], [b]) => (a < b ? -1 : 1));
    return `{${entries
      .map(([key, v]) => `${JSON.stringify(key)}:${canonical(v)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function recordContentHash(record: unknown): string {
  return createHash("sha256").update(canonical(record)).digest("hex");
}

export function packetContentHash(
  recordHashes: readonly string[],
  lessons: readonly unknown[],
): string {
  return createHash("sha256")
    .update(canonical({ records: [...recordHashes], lessons: [...lessons] }))
    .digest("hex");
}
