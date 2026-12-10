
import crypto from "node:crypto";
import pool from "../db.js";

const VALID_ACTIONS = [
  "login",
  "upload",
  "share",
  "revoke",
  "view",
  "download",
];

// Validate that details contains only JSON-compatible values.
function validateJsonValue(value, path = "details", ancestors = new WeakSet()) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`${path} must contain only finite numbers.`);
    }
    return;
  }

  if (typeof value !== "object") {
    throw new Error(`${path} contains an unsupported JSON value.`);
  }

  if (ancestors.has(value)) {
    throw new Error(`${path} must not contain circular references.`);
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      for (let index = 0; index < value.length; index += 1) {
        if (!Object.hasOwn(value, index)) {
          throw new Error(`${path} must not contain sparse arrays.`);
        }

        validateJsonValue(
          value[index],
          `${path}[${index}]`,
          ancestors
        );
      }

      const extraKeys = Reflect.ownKeys(value).filter(
        (key) =>
          key !== "length" &&
          (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) ||
            Number(key) >= value.length)
      );

      if (extraKeys.length > 0) {
        throw new Error(`${path} contains unsupported array properties.`);
      }

      return;
    }

    const prototype = Object.getPrototypeOf(value);

    if (prototype !== Object.prototype && prototype !== null) {
      throw new Error(`${path} must contain plain JSON objects.`);
    }

    if (Object.getOwnPropertySymbols(value).length > 0) {
      throw new Error(`${path} must not contain symbol properties.`);
    }

    for (const key of Object.keys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      if (
        !descriptor ||
        !Object.hasOwn(descriptor, "value") ||
        !descriptor.enumerable
      ) {
        throw new Error(`${path}.${key} must be a normal JSON property.`);
      }

      validateJsonValue(
        descriptor.value,
        `${path}.${key}`,
        ancestors
      );
    }
  } finally {
    ancestors.delete(value);
  }
}

// Sort object keys recursively for consistent JSON serialization.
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

// Generate a SHA-256 hash for an audit entry.
function createEntryHash(entry) {
  const data = JSON.stringify(canonicalize(entry));

  return crypto
    .createHash("sha256")
    .update(data)
    .digest("hex");
}

// Validate and normalize database IDs.
// PostgreSQL BIGINT values are represented as strings.
function normalizeId(value, fieldName, allowNull = false) {
  if (value === null && allowNull) {
    return null;
  }

  const normalized = String(value);

  if (!/^[1-9]\d*$/.test(normalized)) {
    throw new Error(`${fieldName} must be a positive integer.`);
  }

  return normalized;
}

// Append an audit record using an existing transaction client.
// The caller is responsible for BEGIN, COMMIT and ROLLBACK.
export async function appendAudit(client, {
  actorId,
  action,
  documentId = null,
  details = {},
}) {
  if (!client || typeof client.query !== "function") {
    throw new Error("A valid PostgreSQL transaction client is required.");
  }

  const normalizedActorId = normalizeId(actorId, "actorId");
  const normalizedDocumentId = normalizeId(
    documentId,
    "documentId",
    true
  );

  if (!VALID_ACTIONS.includes(action)) {
    throw new Error("Invalid audit action.");
  }

  if (
    details === null ||
    typeof details !== "object" ||
    Array.isArray(details)
  ) {
    throw new Error("Audit details must be a JSON object.");
  }

  validateJsonValue(details);

  // Serialize audit writes to prevent concurrent chain conflicts.
  await client.query(
    "SELECT pg_advisory_xact_lock($1)",
    [847261]
  );

  // Retrieve the most recent audit entry.
  const previousResult = await client.query(
    `SELECT entry_hash
     FROM audit_logs
     ORDER BY id DESC
     LIMIT 1`
  );

  const previousHash =
    previousResult.rows[0]?.entry_hash ?? null;

  const occurredAt = new Date().toISOString();

  // Use strings for BIGINT IDs in the new hash format.
  const entry = {
    actorId: normalizedActorId,
    action,
    documentId: normalizedDocumentId,
    occurredAt,
    details,
    previousHash,
  };

  const entryHash = createEntryHash(entry);

  await client.query(
    `INSERT INTO audit_logs (
      actor_id,
      action,
      document_id,
      occurred_at,
      details,
      previous_hash,
      entry_hash
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      normalizedActorId,
      action,
      normalizedDocumentId,
      occurredAt,
      JSON.stringify(details),
      previousHash,
      entryHash,
    ]
  );

  return {
    success: true,
    entryHash,
  };
}

// Standalone wrapper for isolated testing.
// Real business operations should use appendAudit()
// inside their own shared transaction.
export async function recordAudit(data) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await appendAudit(client, data);

    await client.query("COMMIT");
    transactionStarted = false;

    return result;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Audit transaction rollback failed:",
          rollbackError.message
        );
      }
    }

    throw error;
  } finally {
    client.release();
  }
}
