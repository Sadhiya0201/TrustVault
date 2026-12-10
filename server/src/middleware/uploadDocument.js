
import multer from "multer";

// Initial MIME-type filter.
// The actual file signature will also be checked by the upload route.
const allowedMimeTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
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
        "Only PDF, JPEG and PNG files are allowed."
      );

      error.code = "UNSUPPORTED_FILE_TYPE";

      return callback(error);
    }

    return callback(null, true);
  },
});

export default upload;
