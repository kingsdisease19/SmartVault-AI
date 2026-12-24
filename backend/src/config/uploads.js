// Which files we accept. The key is the MIME type the client claims;
// the value is the extension WE choose for the stored file.
export const ALLOWED_TYPES = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB