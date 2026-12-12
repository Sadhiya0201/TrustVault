import express from "express";
import path from "node:path";
import { createHash, timingSafeEqual } from "node:crypto";

import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import { appendAudit } from "../services/auditService.js";
import {
  downloadStoredDocument,
  removeStoredDocument,
} from "../services/supabaseStorage.js";

const router = express.Router();

// MIME types and their permitted original filename extensions.
const allowedTypes = {
  "application/pdf": [".pdf"],
  "text/plain": [".txt"],
  "application/rtf": [".rtf"],

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.oasis.opendocument.text": [".odt"],

  "text/csv": [".csv"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
  "application/vnd.oasis.opendocument.spreadsheet": [".ods"],

  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [
    ".pptx",
  ],
  "application/vnd.oasis.opendocument.presentation": [".odp"],

  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/gif": [".gif"],
  "image/webp": [".webp"],
  "image/bmp": [".bmp"],

  "application/zip": [".zip"],
  "application/x-7z-compressed": [".7z"],
  "application/vnd.rar": [".rar"],

  "application/json": [".json"],
  "application/xml": [".xml"],
};

// Storage keys must be UUID v4 values followed by a supported extension.
const storageKeyPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|txt|rtf|docx|odt|csv|xlsx|ods|pptx|odp|jpg|jpeg|png|gif|webp|bmp|zip|7z|rar|json|xml)$/;

const validPermissions = ["view", "download"];

function isValidDocumentId(value) {
  return /^[1-9]\d*$/.test(String(value));
}

function verifyFileIntegrity(fileBuffer, recordedSize, recordedHash) {
  const actualSize = String(fileBuffer.length);
  const expectedSize = String(recordedSize);

  if (actualSize !== expectedSize) {
    return false;
  }

  const expectedHash = String(recordedHash).trim().toLowerCase();

  if (!/^[a-f0-9]{64}$/.test(expectedHash)) {
    return false;
  }

  const actualHash = createHash("sha256")
    .update(fileBuffer)
    .digest();

  const expectedHashBuffer = Buffer.from(expectedHash, "hex");

  return timingSafeEqual(actualHash, expectedHashBuffer);
}

function hasValidStorageMetadata(document) {
  const expectedExtensions = allowedTypes[document.mime_type];

  if (
    !expectedExtensions ||
    typeof document.storage_key !== "string" ||
    !storageKeyPattern.test(document.storage_key) ||
    path.basename(document.storage_key) !== document.storage_key ||
    !expectedExtensions.some((extension) =>
      document.storage_key.endsWith(extension)
    )
  ) {
    return false;
  }

  return true;
}

async function retrieveStoredDocument(storageKey) {
  try {
    return await downloadStoredDocument(storageKey);
  } catch (error) {
    if (error.code === "STORAGE_OBJECT_NOT_FOUND") {
      return null;
    }

    throw error;
  }
}

// List documents owned by the authenticated user.
// Only active documents are visible.
router.get("/", requireAuth, async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `
      SELECT
        id,
        original_filename,
        mime_type,
        size_bytes,
        created_at
      FROM documents
      WHERE owner_id = $1
        AND status = 'active'
      ORDER BY created_at DESC, id DESC
      `,
      [req.user.id]
    );

    await appendAudit(client, {
      actorId: req.user.id,
      action: "view",
      documentId: null,
      details: {
        documentCount: result.rowCount,
        activity: "document_list",
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      status: "success",
      count: result.rowCount,
      documents: result.rows,
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Document listing rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Document listing failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve your documents.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// List documents shared with the authenticated user.
// Deleted and pending-deletion documents are not visible.
router.get("/shared-with-me", requireAuth, async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `
      SELECT
        d.id,
        d.original_filename,
        d.mime_type,
        d.size_bytes,
        d.created_at,
        u.full_name AS owner_name,
        dp.permission,
        dp.created_at AS shared_at
      FROM document_permissions dp
      INNER JOIN documents d
        ON d.id = dp.document_id
      INNER JOIN users u
        ON u.id = d.owner_id
      WHERE dp.user_id = $1
        AND d.status = 'active'
      ORDER BY dp.created_at DESC, d.id DESC
      `,
      [req.user.id]
    );

    await appendAudit(client, {
      actorId: req.user.id,
      action: "view",
      documentId: null,
      details: {
        documentCount: result.rowCount,
        activity: "shared_document_list",
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      status: "success",
      count: result.rowCount,
      documents: result.rows,
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Shared listing rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Shared document listing failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to retrieve shared documents.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// Share an active owned document with a registered user.
router.post("/:id/share", requireAuth, async (req, res) => {
  const documentId = req.params.id;
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  const permission = req.body?.permission;

  if (!isValidDocumentId(documentId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid document ID.",
    });
  }

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      status: "error",
      message: "A valid recipient email address is required.",
    });
  }

  if (!validPermissions.includes(permission)) {
    return res.status(400).json({
      status: "error",
      message: "Permission must be either view or download.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const documentResult = await client.query(
      `
      SELECT id
      FROM documents
      WHERE id = $1
        AND owner_id = $2
        AND status = 'active'
      FOR UPDATE
      `,
      [documentId, req.user.id]
    );

    if (documentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Active document not found.",
      });
    }

    const recipientResult = await client.query(
      `
      SELECT id, full_name, email
      FROM users
      WHERE LOWER(email) = $1
      LIMIT 1
      `,
      [email]
    );

    if (recipientResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Recipient account not found.",
      });
    }

    const recipient = recipientResult.rows[0];

    if (String(recipient.id) === String(req.user.id)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        status: "error",
        message: "You cannot share a document with yourself.",
      });
    }

    const insertResult = await client.query(
      `
      INSERT INTO document_permissions
        (document_id, user_id, permission, granted_by)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (document_id, user_id) DO NOTHING
      RETURNING id, permission
      `,
      [documentId, recipient.id, permission, req.user.id]
    );

    if (insertResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        status: "error",
        message: "This document is already shared with that user.",
      });
    }

    await appendAudit(client, {
      actorId: req.user.id,
      action: "share",
      documentId,
      details: {
        recipientId: String(recipient.id),
        recipientEmail: recipient.email,
        permission,
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      status: "success",
      message: "Document shared successfully.",
      share: {
        documentId: String(documentId),
        recipientId: String(recipient.id),
        recipientName: recipient.full_name,
        recipientEmail: recipient.email,
        permission,
      },
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Share rollback error:", rollbackError.message);
      }
    }

    console.error("Document sharing failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to share the document.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// Revoke one recipient's access.
// Only the owner of an active document can do this.
router.delete("/:id/share/:userId", requireAuth, async (req, res) => {
  const { id: documentId, userId } = req.params;

  if (!isValidDocumentId(documentId) || !isValidDocumentId(userId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid document or user ID.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const documentResult = await client.query(
      `
      SELECT id
      FROM documents
      WHERE id = $1
        AND owner_id = $2
        AND status = 'active'
      FOR UPDATE
      `,
      [documentId, req.user.id]
    );

    if (documentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Active document not found.",
      });
    }

    const deleteResult = await client.query(
      `
      DELETE FROM document_permissions
      WHERE document_id = $1
        AND user_id = $2
      RETURNING user_id, permission
      `,
      [documentId, userId]
    );

    if (deleteResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Sharing permission not found.",
      });
    }

    await appendAudit(client, {
      actorId: req.user.id,
      action: "revoke",
      documentId,
      details: {
        recipientId: String(deleteResult.rows[0].user_id),
        previousPermission: deleteResult.rows[0].permission,
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      status: "success",
      message: "Document access revoked successfully.",
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Revoke rollback error:", rollbackError.message);
      }
    }

    console.error("Document access revocation failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to revoke document access.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// Delete an owned document.
// This is a soft delete in PostgreSQL and a real file removal in Supabase.
//
// The pending status and audit event are committed before contacting storage.
// If storage removal fails, the document remains inaccessible and this route
// can be called again by its owner to retry the removal.
router.delete("/:id", requireAuth, async (req, res) => {
  const documentId = req.params.id;

  if (!isValidDocumentId(documentId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid document ID.",
    });
  }

  let client;
  let transactionStarted = false;
  let document;

  try {
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const documentResult = await client.query(
      `
      SELECT
        id,
        owner_id,
        original_filename,
        storage_key,
        mime_type,
        status
      FROM documents
      WHERE id = $1
        AND owner_id = $2
      FOR UPDATE
      `,
      [documentId, req.user.id]
    );

    if (documentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Document not found.",
      });
    }

    document = documentResult.rows[0];

    if (document.status === "deleted") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(200).json({
        status: "success",
        message: "Document has already been deleted.",
      });
    }

    if (
      document.status !== "active" &&
      document.status !== "deletion_pending"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        status: "error",
        message: "Document has an invalid deletion status.",
      });
    }

    if (!hasValidStorageMetadata(document)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      console.error(
        "Invalid storage metadata during document deletion:",
        document.id
      );

      return res.status(500).json({
        status: "error",
        message: "Document storage information is invalid.",
      });
    }

    // Start the deletion only once.
    // A retry of deletion_pending must not create another delete audit event.
    if (document.status === "active") {
      await client.query(
        `
        UPDATE documents
        SET status = 'deletion_pending'
        WHERE id = $1
          AND owner_id = $2
          AND status = 'active'
        `,
        [documentId, req.user.id]
      );

      const revokedResult = await client.query(
        `
        DELETE FROM document_permissions
        WHERE document_id = $1
        RETURNING user_id
        `,
        [documentId]
      );

      await appendAudit(client, {
        actorId: req.user.id,
        action: "delete",
        documentId,
        details: {
          originalFilename: document.original_filename,
          revokedShareCount: revokedResult.rowCount,
          deletionStatus: "deletion_pending",
        },
      });
    } else {
      // A previous attempt may have committed pending status before
      // storage removal failed. Ensure no permissions remain.
      await client.query(
        `
        DELETE FROM document_permissions
        WHERE document_id = $1
        `,
        [documentId]
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Document deletion transaction rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Document deletion preparation failed:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Unable to prepare document deletion.",
    });
  } finally {
    if (client) {
      client.release();
      client = null;
    }
  }

  // The document is already inaccessible at this point.
  // Remove the actual object from the private Supabase bucket.
  try {
    await removeStoredDocument(document.storage_key);
  } catch (error) {
    console.error(
      "Supabase document deletion failed:",
      error.message
    );

    return res.status(503).json({
      status: "error",
      message:
        "Document access has been disabled, but file removal failed. Please retry deletion.",
      deletionStatus: "deletion_pending",
    });
  }

  // Mark the metadata as deleted only after Supabase confirms removal.
  try {
    const updateResult = await pool.query(
      `
      UPDATE documents
      SET status = 'deleted'
      WHERE id = $1
        AND owner_id = $2
        AND status = 'deletion_pending'
      RETURNING id
      `,
      [documentId, req.user.id]
    );

    if (updateResult.rowCount === 0) {
      const currentResult = await pool.query(
        `
        SELECT status
        FROM documents
        WHERE id = $1
          AND owner_id = $2
        `,
        [documentId, req.user.id]
      );

      if (currentResult.rows[0]?.status !== "deleted") {
        console.error(
          "Document file was removed but metadata could not be finalized:",
          documentId
        );

        return res.status(503).json({
          status: "error",
          message:
            "The file was removed, but deletion is not yet finalized. Please retry.",
          deletionStatus: "deletion_pending",
        });
      }
    }

    return res.status(200).json({
      status: "success",
      message: "Document deleted successfully.",
      documentId: String(documentId),
    });
  } catch (error) {
    console.error(
      "Document deletion finalization failed:",
      error.message
    );

    return res.status(503).json({
      status: "error",
      message:
        "The file was removed, but deletion is not yet finalized. Please retry.",
      deletionStatus: "deletion_pending",
    });
  }
});

// Preview an active owned document or one shared with view or download
// permission. Only PDF and safe raster image formats can be previewed.
router.get("/:id/view", requireAuth, async (req, res) => {
  const documentId = req.params.id;

  if (!isValidDocumentId(documentId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid document ID.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    const documentResult = await pool.query(
      `
      SELECT
        d.id,
        d.owner_id,
        d.original_filename,
        d.storage_key,
        d.mime_type,
        d.size_bytes,
        d.sha256_hash
      FROM documents d
      WHERE d.id = $1
        AND d.status = 'active'
        AND (
          d.owner_id = $2
          OR EXISTS (
            SELECT 1
            FROM document_permissions dp
            WHERE dp.document_id = d.id
              AND dp.user_id = $2
              AND dp.permission IN ('view', 'download')
          )
        )
      LIMIT 1
      `,
      [documentId, req.user.id]
    );

    if (documentResult.rowCount === 0) {
      return res.status(404).json({
        status: "error",
        message: "Document not found.",
      });
    }

    const document = documentResult.rows[0];

    if (!hasValidStorageMetadata(document)) {
      console.error("Invalid document storage metadata:", document.id);

      return res.status(500).json({
        status: "error",
        message: "Document storage information is invalid.",
      });
    }

    const fileBuffer = await retrieveStoredDocument(document.storage_key);

    if (!fileBuffer) {
      return res.status(404).json({
        status: "error",
        message: "Document file is not available.",
      });
    }

    if (
      !verifyFileIntegrity(
        fileBuffer,
        document.size_bytes,
        document.sha256_hash
      )
    ) {
      console.error("Document file integrity check failed:", document.id);

      return res.status(500).json({
        status: "error",
        message: "Document file verification failed.",
      });
    }

    // Recheck access after retrieving the file.
    // This prevents serving a file when its permission or active status
    // changed while the storage request was running.
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const accessResult = await client.query(
      `
      SELECT d.id
      FROM documents d
      WHERE d.id = $1
        AND d.status = 'active'
        AND (
          d.owner_id = $2
          OR EXISTS (
            SELECT 1
            FROM document_permissions dp
            WHERE dp.document_id = d.id
              AND dp.user_id = $2
              AND dp.permission IN ('view', 'download')
          )
        )
      FOR UPDATE
      `,
      [documentId, req.user.id]
    );

    if (accessResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Document access is no longer available.",
      });
    }

    await appendAudit(client, {
      actorId: req.user.id,
      action: "view",
      documentId: document.id,
      details: {
        originalFilename: document.original_filename,
        mimeType: document.mime_type,
        sizeBytes: String(document.size_bytes),
        sha256Hash: String(document.sha256_hash).trim(),
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    client.release();
    client = null;

    res.status(200);
    res.setHeader("Content-Type", document.mime_type);
    res.setHeader("Content-Length", String(fileBuffer.length));
    res.setHeader(
      "Content-Disposition",
      `inline; filename*=UTF-8''${encodeURIComponent(
        document.original_filename
      )}`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    return res.send(fileBuffer);
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("View rollback error:", rollbackError.message);
      }
    }

    console.error("Document viewing failed:", error.message);

    if (!res.headersSent) {
      return res.status(500).json({
        status: "error",
        message: "Unable to view the document.",
      });
    }

    return res.destroy(error);
  } finally {
    if (client) {
      client.release();
    }
  }
});

// Download an active owned document or one shared with download permission.
router.get("/:id/download", requireAuth, async (req, res) => {
  const documentId = req.params.id;

  if (!isValidDocumentId(documentId)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid document ID.",
    });
  }

  let client;
  let transactionStarted = false;

  try {
    const documentResult = await pool.query(
      `
      SELECT
        d.id,
        d.owner_id,
        d.original_filename,
        d.storage_key,
        d.mime_type,
        d.size_bytes,
        d.sha256_hash
      FROM documents d
      WHERE d.id = $1
        AND d.status = 'active'
        AND (
          d.owner_id = $2
          OR EXISTS (
            SELECT 1
            FROM document_permissions dp
            WHERE dp.document_id = d.id
              AND dp.user_id = $2
              AND dp.permission = 'download'
          )
        )
      LIMIT 1
      `,
      [documentId, req.user.id]
    );

    if (documentResult.rowCount === 0) {
      return res.status(404).json({
        status: "error",
        message: "Document not found.",
      });
    }

    const document = documentResult.rows[0];

    if (!hasValidStorageMetadata(document)) {
      console.error("Invalid document storage metadata:", document.id);

      return res.status(500).json({
        status: "error",
        message: "Document storage information is invalid.",
      });
    }

    const fileBuffer = await retrieveStoredDocument(document.storage_key);

    if (!fileBuffer) {
      return res.status(404).json({
        status: "error",
        message: "Document file is not available.",
      });
    }

    if (
      !verifyFileIntegrity(
        fileBuffer,
        document.size_bytes,
        document.sha256_hash
      )
    ) {
      console.error("Document file integrity check failed:", document.id);

      return res.status(500).json({
        status: "error",
        message: "Document file verification failed.",
      });
    }

    // Recheck access after retrieving the file.
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const accessResult = await client.query(
      `
      SELECT d.id
      FROM documents d
      WHERE d.id = $1
        AND d.status = 'active'
        AND (
          d.owner_id = $2
          OR EXISTS (
            SELECT 1
            FROM document_permissions dp
            WHERE dp.document_id = d.id
              AND dp.user_id = $2
              AND dp.permission = 'download'
          )
        )
      FOR UPDATE
      `,
      [documentId, req.user.id]
    );

    if (accessResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        status: "error",
        message: "Document access is no longer available.",
      });
    }

    await appendAudit(client, {
      actorId: req.user.id,
      action: "download",
      documentId: document.id,
      details: {
        originalFilename: document.original_filename,
        mimeType: document.mime_type,
        sizeBytes: String(document.size_bytes),
        sha256Hash: String(document.sha256_hash).trim(),
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    client.release();
    client = null;

    res.status(200);
    res.setHeader("Content-Type", document.mime_type);
    res.setHeader("Content-Length", String(fileBuffer.length));
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent(
        document.original_filename
      )}`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    return res.send(fileBuffer);
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Download rollback error:", rollbackError.message);
      }
    }

    console.error("Document download failed:", error.message);

    if (!res.headersSent) {
      return res.status(500).json({
        status: "error",
        message: "Unable to download the document.",
      });
    }

    return res.destroy(error);
  } finally {
    if (client) {
      client.release();
    }
  }
});

export default router;