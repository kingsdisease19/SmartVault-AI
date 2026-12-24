import { pool } from "../config/database.js";

// Newest documents first, with the category name joined in.
export async function listDocuments({ limit = 20 } = {}) {
  // $1 is a placeholder: pg sends the value separately from the SQL text.
  // Never build SQL by gluing user input into a string (SQL injection).
  const result = await pool.query(
    `SELECT d.id,
            d.name,
            d.original_filename AS "originalFilename",
            d.mime_type         AS "mimeType",
            d.file_size_bytes   AS "fileSizeBytes",
            d.status,
            d.created_at        AS "createdAt",
            c.name              AS category
     FROM documents d
     LEFT JOIN categories c ON c.id = d.category_id
     ORDER BY d.created_at DESC
     LIMIT $1`,
    [limit]
  );

  // pg returns BIGINT columns as strings (they can exceed JavaScript's safe
  // integer range in theory). File sizes are far below that, so convert.
  return result.rows.map((row) => ({
    ...row,
    fileSizeBytes: Number(row.fileSizeBytes),
  }));
}

export async function createDocument({
  name,
  originalFilename,
  mimeType,
  fileSizeBytes,
  storagePath,
  categoryId,
}) {
  // RETURNING gives back the new row (including the generated id and timestamps)
  // without a second query.
  const result = await pool.query(
    `INSERT INTO documents
       (name, original_filename, mime_type, file_size_bytes, storage_path, category_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id,
               name,
               original_filename AS "originalFilename",
               mime_type         AS "mimeType",
               file_size_bytes   AS "fileSizeBytes",
               status,
               category_id       AS "categoryId",
               created_at        AS "createdAt"`,
    [name, originalFilename, mimeType, fileSizeBytes, storagePath, categoryId]
  );

  const row = result.rows[0];
  return { ...row, fileSizeBytes: Number(row.fileSizeBytes) };
}