
import multer from "multer";

// MIME types accepted by the document upload route.
const allowedMimeTypes = new Set([
  // Documents
  "application/pdf",
  "text/plain",
  "application/rtf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.oasis.opendocument.text",

  // Spreadsheets
  "text/csv",
  "application/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.oasis.opendocument.spreadsheet",

  // Presentations
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.oasis.opendocument.presentation",

  // Images
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",

  // Archives
  "application/zip",
  "application/x-zip-compressed",
  "application/x-7z-compressed",
  "application/vnd.rar",
  "application/x-rar-compressed",

  // Data files
  "application/json",
  "text/json",
  "application/xml",
  "text/xml",
]);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
    fields: 5,
    parts: 6,
  },

  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error(
        "This file format is not supported. Please upload a supported document, spreadsheet, presentation, image, archive or data file."
      );

      error.code = "UNSUPPORTED_FILE_TYPE";

      return callback(error);
    }

    return callback(null, true);
  },
});

export default upload;
