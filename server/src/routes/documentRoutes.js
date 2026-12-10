
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stat, createReadStream } from "node:fs";

import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import { appendAudit } from "../services/auditService.js";

const router = express.Router();

const storageDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../private-storage"
);

const allowedTypes = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

const storageKeyPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|jpg|png)$/;

// List documents belonging only to the authenticated user.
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

// Download a document only when it belongs to the authenticated user.
router.get("/:id/download", requireAuth, async (req, res) => {
  const documentId = req.params.id;

  if (!/^[1-9]\d*$/.test(documentId)) {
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
        id,
        owner_id,
        original_filename,
        storage_key,
        mime_type,
        size_bytes,
        sha256_hash
      FROM documents
      WHERE id = $1 AND owner_id = $2
      LIMIT 1
      `,
      [documentId, req.user.id]
    );

    // Return the same response for missing and non-owned documents.
    if (documentResult.rowCount === 0) {
      return res.status(404).json({
        status: "error",
        message: "Document not found.",
      });
    }

    const document = documentResult.rows[0];

    const expectedExtension = allowedTypes[document.mime_type];

    if (
      !expectedExtension ||
      !storageKeyPattern.test(document.storage_key) ||
      path.basename(document.storage_key) !== document.storage_key ||
      !document.storage_key.endsWith(expectedExtension)
    ) {
      console.error(
        "Invalid document storage metadata:",
        document.id
      );

      return res.status(500).json({
        status: "error",
        message: "Document storage information is invalid.",
      });
    }

    const storagePath = path.resolve(
      storageDirectory,
      document.storage_key
    );

    if (path.dirname(storagePath) !== storageDirectory) {
      return res.status(500).json({
        status: "error",
        message: "Document storage path is invalid.",
      });
    }

    // Verify that the private file exists and matches its recorded size.
    let fileInformation;

    try {
      fileInformation = await new Promise((resolve, reject) => {
        stat(storagePath, (error, information) => {
          if (error) {
            return reject(error);
          }

          resolve(information);
        });
      });
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          status: "error",
          message: "Document file is not available.",
        });
      }

      throw error;
    }

    if (
      !fileInformation.isFile() ||
      String(fileInformation.size) !== String(document.size_bytes)
    ) {
      console.error(
        "Document file integrity check failed:",
        document.id
      );

      return res.status(500).json({
        status: "error",
        message: "Document file verification failed.",
      });
    }

    // Record the authorized download before sending the file.
    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    await appendAudit(client, {
      actorId: req.user.id,
      action: "download",
      documentId: document.id,
      details: {
        originalFilename: document.original_filename,
        mimeType: document.mime_type,
        sizeBytes: String(document.size_bytes),
        sha256Hash: document.sha256_hash,
      },
    });

    await client.query("COMMIT");
    transactionStarted = false;

    client.release();
    client = null;

    res.status(200);
    res.setHeader("Content-Type", document.mime_type);
    res.setHeader(
      "Content-Length",
      String(document.size_bytes)
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent(
        document.original_filename
      )}`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");

    const fileStream = createReadStream(storagePath);

    fileStream.on("error", (error) => {
      console.error("Document download stream error:", error.message);

      if (!res.headersSent) {
        return res.status(500).json({
          status: "error",
          message: "Unable to download the document.",
        });
      }

      res.destroy(error);
    });

    return fileStream.pipe(res);
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Download rollback error:",
          rollbackError.message
        );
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
