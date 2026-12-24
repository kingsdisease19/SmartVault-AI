import { Router } from "express";
import { getDocuments, uploadDocument } from "../controllers/documentController.js";
import { uploadSingleDocument } from "../middleware/upload.js";

const router = Router();

router.get("/", getDocuments);
// Middleware order matters: multer runs first, then our controller.
router.post("/", uploadSingleDocument, uploadDocument);

export default router;
