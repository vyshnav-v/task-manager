import express from "express";
import {
  uploadFile,
  getUploads,
  downloadFile,
  deleteFile,
} from "../controllers/uploadController";
import { authenticate } from "../middleware/auth";
import { upload } from "../middleware/upload";
import { uploadLimiter } from "../middleware/rateLimiter";

const router = express.Router();

router.use(authenticate);

router.post("/", uploadLimiter, upload.single("file"), uploadFile);
router.get("/", getUploads);
router.get("/:id/download", downloadFile);
router.delete("/:id", deleteFile);

export default router;
