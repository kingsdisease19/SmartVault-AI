import { listDocuments } from "../services/documentService.js";

export async function getDocuments(req, res) {
  const documents = await listDocuments();
  res.status(200).json({ count: documents.length, documents });
}