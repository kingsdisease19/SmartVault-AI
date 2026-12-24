import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { config } from "../config/env.js";
import { ALLOWED_TYPES, MAX_FILE_SIZE_BYTES } from "../config/uploads.js";

// Decides WHERE and under WHAT NAME multer writes the file.
const storage = multer.diskStorage({
  destination(req, file, cb) {
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    const directory = path.join(config.storageDir, year, month);
    fs.mkdirSync(directory, { recursive: true });
    cb(null, directory);
  },
  filename(req, file, cb) {
    // Random name + our own extension. The user's filename is never used on disk.
    cb(null, `${crypto.randomUUID()}${ALLOWED_TYPES[file.mimetype]}`);
  },
});

// Runs BEFORE anything is written. Rejecting here means nothing touches the disk.
function fileFilter(req, file, cb) {
  if (ALLOWED_TYPES[file.mimetype]) {
    return cb(null, true);
  }
  const error = new Error("Unsupported file type. Allowed: PDF, DOCX, TXT.");
  error.status = 400;
  cb(error);
}

// Expects exactly one file, in a form field named "file".
export const uploadSingleDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
}).single("file");