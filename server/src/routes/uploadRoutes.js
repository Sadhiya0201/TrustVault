
import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import { unzipSync } from "fflate";

import pool from "../db.js";
import requireAuth from "../middleware/requireAuth.js";
import upload from "../middleware/uploadDocument.js";
import { appendAudit } from "../services/auditService.js";
import {
  uploadStoredDocument,
  removeStoredDocument,
} from "../services/supabaseStorage.js";

const router = express.Router();

// Supported file extensions and their stored MIME types.
const supportedTypes = {
  // Documents
  ".pdf": {
    mime: "application/pdf",
    detectedMime: "application/pdf",
  },
  ".txt": {
    mime: "text/plain",
    text: true,
  },
  ".rtf": {
    mime: "application/rtf",
    rtf: true,
  },
  ".docx": {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    zip: true,
    requiredFiles: ["[Content_Types].xml", "word/document.xml"],
  },
  ".odt": {
    mime: "application/vnd.oasis.opendocument.text",
    zip: true,
    requiredFiles: ["mimetype", "content.xml"],
    mimetypeContent: "application/vnd.oasis.opendocument.text",
  },

  // Spreadsheets
  ".csv": {
    mime: "text/csv",
    text: true,
  },
  ".xlsx": {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    zip: true,
    requiredFiles: ["[Content_Types].xml", "xl/workbook.xml"],
  },
  ".ods": {
    mime: "application/vnd.oasis.opendocument.spreadsheet",
    zip: true,
    requiredFiles: ["mimetype", "content.xml"],
    mimetypeContent: "application/vnd.oasis.opendocument.spreadsheet",
  },

  // Presentations
  ".pptx": {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    zip: true,
    requiredFiles: ["[Content_Types].xml", "ppt/presentation.xml"],
  },
  ".odp": {
    mime: "application/vnd.oasis.opendocument.presentation",
    zip: true,
    requiredFiles: ["mimetype", "content.xml"],
    mimetypeContent: "application/vnd.oasis.opendocument.presentation",
  },

  // Images
  ".jpg": {
    mime: "image/jpeg",
    detectedMime: "image/jpeg",
  },
  ".jpeg": {
    mime: "image/jpeg",
    detectedMime: "image/jpeg",
  },
  ".png": {
    mime: "image/png",
    detectedMime: "image/png",
  },
  ".gif": {
    mime: "image/gif",
    detectedMime: "image/gif",
  },
  ".webp": {
    mime: "image/webp",
    detectedMime: "image/webp",
  },
  ".bmp": {
    mime: "image/bmp",
    detectedMime: "image/bmp",
  },

  // Archives
  ".zip": {
    mime: "application/zip",
    detectedMime: "application/zip",
  },
  ".7z": {
    mime: "application/x-7z-compressed",
    detectedMime: "application/x-7z-compressed",
  },
  ".rar": {
    mime: "application/vnd.rar",
    detectedMime: "application/vnd.rar",
  },

  // Data files
  ".json": {
    mime: "application/json",
    json: true,
  },
  ".xml": {
    mime: "application/xml",
    text: true,
  },
};

const acceptedMimeTypes = new Set([
  "application/pdf",
  "text/plain",
  "application/rtf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.oasis.opendocument.text",
  "text/csv",
  "application/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.oasis.opendocument.spreadsheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.oasis.opendocument.presentation",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",
  "application/zip",
  "application/x-zip-compressed",
  "application/x-7z-compressed",
  "application/vnd.rar",
  "application/x-rar-compressed",
  "application/json",
  "text/json",
  "application/xml",
  "text/xml",
]);

// MIME types that file-type can report for valid ZIP-based
// Office documents.
const validOfficeZipMimeTypes = new Set([
  "application/zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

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
    throw new Error(
      "Invalid filename. Use a name up to 255 characters."
    );
  }

  return safe;
}

function isValidUtf8(buffer) {
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return true;
  } catch {
    return false;
  }
}

function hasValidTextContent(buffer) {
  if (buffer.length === 0 || buffer.includes(0)) {
    return false;
  }

  return isValidUtf8(buffer);
}

function validateTextFile(extension, buffer, config) {
  if (!hasValidTextContent(buffer)) {
    return false;
  }

  const content = buffer.toString("utf8").trim();

  if (!content) {
    return false;
  }

  if (config.rtf) {
    return content.startsWith("{\\rtf");
  }

  if (config.json) {
    try {
      JSON.parse(content);
      return true;
    } catch {
      return false;
    }
  }

  if (extension === ".xml") {
    return content.startsWith("<");
  }

  return true;
}

// Validate the internal structure of Office/OpenDocument archives.
function validateOfficeArchive(buffer, config) {
  try {
    const entries = unzipSync(buffer, {
      filter(file) {
        return config.requiredFiles.includes(file.name);
      },
    });

    const foundFiles = Object.keys(entries);

    const missingFiles = config.requiredFiles.filter(
      (requiredFile) => !entries[requiredFile]
    );

    if (missingFiles.length > 0) {
      return {
        valid: false,
        foundFiles,
        missingFiles,
        reason: "Required archive files are missing.",
      };
    }

    if (config.mimetypeContent) {
      const mimetype = entries.mimetype.toString();

      if (mimetype !== config.mimetypeContent) {
        return {
          valid: false,
          foundFiles,
          missingFiles: [],
          reason: "OpenDocument MIME declaration does not match.",
        };
      }
    }

    return {
      valid: true,
      foundFiles,
      missingFiles: [],
      reason: "Archive structure accepted.",
    };
  } catch (error) {
    return {
      valid: false,
      foundFiles: [],
      missingFiles: config.requiredFiles,
      reason: error.message,
    };
  }
}

async function detectDocumentType(file, originalExtension) {
  const config = supportedTypes[originalExtension];

  console.log("TrustVault file diagnostic:", {
    extension: originalExtension,
    browserMimeType: file.mimetype,
    fileSize: file.size,
  });

  if (!config) {
    console.log("Validation rejected: unsupported extension.");
    return null;
  }

  if (!acceptedMimeTypes.has(file.mimetype)) {
    console.log("Validation rejected: browser MIME type not accepted.");
    return null;
  }

  // Text-based formats need content validation.
  if (config.text || config.rtf || config.json) {
    const validText = validateTextFile(
      originalExtension,
      file.buffer,
      config
    );

    console.log("Text validation result:", validText);

    if (!validText) {
      return null;
    }

    return config;
  }

  const detected = await fileTypeFromBuffer(file.buffer);

  console.log("Detected file MIME type:", detected?.mime || "unknown");

  if (!detected) {
    console.log("Validation rejected: file signature not detected.");
    return null;
  }

  // PDF, images and standalone archives must match
  // their actual detected file signatures.
  if (config.detectedMime) {
    if (detected.mime !== config.detectedMime) {
      console.log("Validation rejected: detected MIME mismatch.", {
        expected: config.detectedMime,
        actual: detected.mime,
      });

      return null;
    }

    return config;
  }

  // Office and OpenDocument formats use ZIP containers.
  if (config.zip) {
    const archiveResult = validateOfficeArchive(
      file.buffer,
      config
    );

    console.log("TrustVault archive diagnostic:", {
      extension: originalExtension,
      detectedMime: detected.mime,
      isZip: validOfficeZipMimeTypes.has(detected.mime),
      archiveValid: archiveResult.valid,
      foundFiles: archiveResult.foundFiles,
      missingFiles: archiveResult.missingFiles,
      reason: archiveResult.reason,
    });

    if (!validOfficeZipMimeTypes.has(detected.mime)) {
      return null;
    }

    if (!archiveResult.valid) {
      return null;
    }

    return config;
  }

  return null;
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

    let originalFilename;

    try {
      originalFilename = getSafeOriginalFilename(
        file.originalname
      );
    } catch (error) {
      return res.status(400).json({
        status: "error",
        message: error.message,
      });
    }

    const originalExtension = path
      .extname(originalFilename)
      .toLowerCase();

    let typeConfig;

    try {
      typeConfig = await detectDocumentType(
        file,
        originalExtension
      );
    } catch (error) {
      console.error(
        "File type detection failed:",
        error.message
      );

      return res.status(415).json({
        status: "error",
        message: "Unable to identify this file format.",
      });
    }

    if (!typeConfig) {
      console.log("TrustVault upload rejected:", {
        filename: originalFilename,
        extension: originalExtension,
      });

      return res.status(415).json({
        status: "error",
        message:
          "The file content does not match a supported document format or its filename extension.",
      });
    }

    const detectedMimeType = typeConfig.mime;

    // Keep the original extension in the generated storage key.
    const storageKey =
      `${crypto.randomUUID()}${originalExtension}`;

    const sha256Hash = crypto
      .createHash("sha256")
      .update(file.buffer)
      .digest("hex");

    let fileUploaded = false;
    let transactionStarted = false;
    let transactionCommitted = false;
    let client;

    try {
      // Store the file in the private Supabase Storage bucket.
      await uploadStoredDocument(
        storageKey,
        file.buffer,
        detectedMimeType
      );

      fileUploaded = true;

      // Save document metadata and its audit entry together.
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

      // Remove the Supabase object if the database operation failed.
      if (fileUploaded && !transactionCommitted) {
        try {
          await removeStoredDocument(storageKey);
        } catch (cleanupError) {
          console.error(
            "Supabase uploaded file cleanup error:",
            cleanupError.message
          );
        }
      }

      console.error(
        "Document upload failed:",
        error.message
      );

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
