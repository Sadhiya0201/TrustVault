
import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile, unlink } from "node:fs/promises";

import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import upload from "../middleware/uploadDocument.js";
import { appendAudit } from "../services/auditService.js";

const router = express.Router();

const storageDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../private-storage"
);

const allowedTypes = {
  "application/pdf": {
    extension: ".pdf",
    signature: (buffer) =>
      buffer.length >= 5 &&
      buffer.subarray(0, 5).toString("ascii") === "%PDF-",
  },
  "image/jpeg": {
    extension: ".jpg",
    signature: (buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  "image/png": {
    extension: ".png",
    signature: (buffer) =>
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      ),
  },
};

function receiveDocument(req, res, next) {
  upload.single("document")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

      return res.status(statusCode).json({
        status: "error",
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "File exceeds the 10 MB upload limit."
            : "Invalid upload request.",
      });
    }

    if (error.code === "UNSUPPORTED_FILE_TYPE") {
      return res.status(415).json({
        status: "error",
        message: error.message,
      });
    }

    console.error("Upload middleware error:", error.message);

    return res.status(400).json({
      status: "error",
      message: "Unable to process the uploaded file.",
    });
  });
}

function getSafeOriginalFilename(filename) {
  const normalized = filename.replace(/\\/g, "/");
  const base = path.basename(normalized);

  const safe = base
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();

  if (!safe || safe.length > 255) {
    throw new Error("Invalid filename. Use a name up to 255 characters.");
  }

  return safe;
}

router.post(
  "/",
  requireAuth,
  receiveDocument,
  async (req, res) => {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        status: "error",
        message: "Please select a document to upload.",
      });
    }

    const detectedType = Object.entries(allowedTypes).find(
      ([, config]) => config.signature(file.buffer)
    );

    if (!detectedType) {
      return res.status(415).json({
        status: "error",
        message: "The file content is not a supported PDF, JPEG or PNG.",
      });
    }

    const [detectedMimeType, typeConfig] = detectedType;

    if (file.mimetype !== detectedMimeType) {
      return res.status(415).json({
        status: "error",
        message: "The file content does not match its declared file type.",
      });
    }

    let originalFilename;

    try {
      originalFilename = getSafeOriginalFilename(file.originalname);
    } catch (error) {
      return res.status(400).json({
        status: "error",
        message: error.message,
      });
    }

    const originalExtension = path.extname(originalFilename).toLowerCase();

    const allowedExtensions =
      detectedMimeType === "image/jpeg"
        ? [".jpg", ".jpeg"]
        : [typeConfig.extension];

    if (!allowedExtensions.includes(originalExtension)) {
      return res.status(415).json({
        status: "error",
        message: "The filename extension does not match the file content.",
      });
    }

    const storageKey =
      `${crypto.randomUUID()}${typeConfig.extension}`;

    const storagePath = path.resolve(
      storageDirectory,
      storageKey
    );

    const sha256Hash = crypto
      .createHash("sha256")
      .update(file.buffer)
      .digest("hex");

    let fileWritten = false;
    let transactionStarted = false;
    let transactionCommitted = false;
    let client;

    try {
      await mkdir(storageDirectory, {
        recursive: true,
        mode: 0o700,
      });

      await writeFile(storagePath, file.buffer, {
        flag: "wx",
        mode: 0o600,
      });

      fileWritten = true;

      client = await pool.connect();

      await client.query("BEGIN");
      transactionStarted = true;

      const documentResult = await client.query(
        `
        INSERT INTO documents (
          owner_id,
          original_filename,
          storage_key,
          mime_type,
          size_bytes,
          sha256_hash
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id,
          owner_id,
          original_filename,
          mime_type,
          size_bytes,
          sha256_hash,
          created_at
        `,
        [
          req.user.id,
          originalFilename,
          storageKey,
          detectedMimeType,
          file.size,
          sha256Hash,
        ]
      );

      const document = documentResult.rows[0];

      await appendAudit(client, {
        actorId: req.user.id,
        action: "upload",
        documentId: document.id,
        details: {
          originalFilename,
          mimeType: detectedMimeType,
          sizeBytes: file.size,
          sha256Hash,
        },
      });

      await client.query("COMMIT");
      transactionStarted = false;
      transactionCommitted = true;

      return res.status(201).json({
        status: "success",
        message: "Document uploaded successfully.",
        document,
      });
    } catch (error) {
      if (transactionStarted && client) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          console.error(
            "Upload rollback error:",
            rollbackError.message
          );
        }
      }

      if (fileWritten && !transactionCommitted) {
        try {
          await unlink(storagePath);
        } catch (cleanupError) {
          console.error(
            "Uploaded file cleanup error:",
            cleanupError.message
          );
        }
      }

      console.error("Document upload failed:", error.message);

      return res.status(500).json({
        status: "error",
        message: "Document upload failed. Please try again.",
      });
    } finally {
      if (client) {
        client.release();
      }
    }
  }
);

export default router;
