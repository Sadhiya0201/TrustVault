
import crypto from "node:crypto";
import pool from "./db.js";

// Sort object keys recursively for consistent serialization.
function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (value !== null && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((result, key) => {
        result[key] = canonicalize(value[key]);
        return result;
      }, {});
  }

  return value;
}

// Generate SHA-256 hash from serialized data.
function hashData(data) {
  return crypto
    .createHash("sha256")
    .update(data)
    .digest("hex");
}

// Build the original numeric-ID representation.
function normalizeNumericEntry(entry) {
  return {
    actorId: Number(entry.actor_id),
    action: entry.action,
    documentId:
      entry.document_id === null
        ? null
        : Number(entry.document_id),
    occurredAt: new Date(entry.occurred_at).toISOString(),
    details: entry.details,
    previousHash: entry.previous_hash,
  };
}

// Build the new string-ID representation.
function normalizeStringEntry(entry) {
  return {
    actorId: String(entry.actor_id),
    action: entry.action,
    documentId:
      entry.document_id === null
        ? null
        : String(entry.document_id),
    occurredAt: new Date(entry.occurred_at).toISOString(),
    details: entry.details,
    previousHash: entry.previous_hash,
  };
}

// Verify the original serialization format.
function calculateLegacyHash(entry) {
  return hashData(
    JSON.stringify(normalizeNumericEntry(entry))
  );
}

// Verify canonical JSON with numeric IDs.
function calculateNumericCanonicalHash(entry) {
  return hashData(
    JSON.stringify(
      canonicalize(normalizeNumericEntry(entry))
    )
  );
}

// Verify canonical JSON with string IDs.
function calculateStringCanonicalHash(entry) {
  return hashData(
    JSON.stringify(
      canonicalize(normalizeStringEntry(entry))
    )
  );
}

// Verify the complete audit chain.
async function verifyAuditChain() {
  const result = await pool.query(
    `SELECT
       id,
       actor_id,
       action,
       document_id,
       occurred_at,
       details,
       previous_hash,
       entry_hash
     FROM audit_logs
     ORDER BY id ASC`
  );

  let expectedPreviousHash = null;
  let legacyCount = 0;
  let numericCanonicalCount = 0;
  let stringCanonicalCount = 0;

  for (const entry of result.rows) {
    if (entry.previous_hash !== expectedPreviousHash) {
      console.error(
        `Chain link verification failed at record ${entry.id}`
      );
      return false;
    }

    if (entry.entry_hash === calculateStringCanonicalHash(entry)) {
      stringCanonicalCount++;
    } else if (
      entry.entry_hash === calculateNumericCanonicalHash(entry)
    ) {
      numericCanonicalCount++;
    } else if (entry.entry_hash === calculateLegacyHash(entry)) {
      legacyCount++;
      console.log(`Legacy-format record verified: ${entry.id}`);
    } else {
      console.error(
        `Hash verification failed at record ${entry.id}`
      );
      return false;
    }

    expectedPreviousHash = entry.entry_hash;
  }

  console.log("--------------------------------");
  console.log("Audit chain verification successful!");
  console.log("Total verified records:", result.rowCount);
  console.log("Legacy-format records:", legacyCount);
  console.log("Numeric canonical records:", numericCanonicalCount);
  console.log("String canonical records:", stringCanonicalCount);
  console.log("--------------------------------");

  return true;
}

// Run verification.
try {
  const valid = await verifyAuditChain();

  if (!valid) {
    process.exitCode = 1;
  }
} catch (error) {
  console.error("Audit verification error:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
