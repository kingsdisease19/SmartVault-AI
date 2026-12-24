import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config/env.js";
import { listDocuments, createDocument } from "../services/documentService.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export async function getDocuments(req, res) {
  const documents = await listDocuments();
  res.status(200).json({ count: documents.length, documents });
}

export async function uploadDocument(req, res) {
  // multer has already saved the file by the time we get here.
  if (!req.file) {
    throw badRequest("No file uploaded. Send it in a form field named 'file'.");
  }

  try {
    const displayName =
      (req.body?.name || "").trim() || path.parse(req.file.originalname).name;
    if (displayName.length > 200) {
      throw badRequest("Name must be 200 characters or fewer.");
    }

    const categoryId = req.body?.categoryId || null;
    if (categoryId && !UUID_PATTERN.test(categoryId)) {
      throw badRequest("categoryId must be a valid UUID.");
    }

    // Store a path RELATIVE to the storage folder, always with forward slashes.
    const storagePath = path
      .relative(config.storageDir, req.file.path)
      .split(path.sep)
      .join("/");

    const document = await createDocument({
      name: displayName,
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size,
      storagePath,
      categoryId,
    });

    res.status(201).json({ document });
  } catch (error) {
    // Whatever went wrong, don't leave an orphan file with no database row.
    await fs.rm(req.file.path, { force: true });

    if (error.code === "23503") {
      // PostgreSQL foreign key violation: that category doesn't exist.
      throw badRequest("That category does not exist.");
    }
    throw error;
  }
}
