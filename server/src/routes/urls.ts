import express from "express";
import { body } from "express-validator";
import {
  createShortUrl,
  getShortUrlStats,
  deleteShortUrl,
} from "../controllers/urlController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

const urlValidation = [
  body("originalUrl")
    .trim()
    .notEmpty()
    .withMessage("URL is required")
    .isURL()
    .withMessage("Must be a valid URL"),
  body("customCode")
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage("Custom code must be 3-20 characters")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Custom code can only contain letters, numbers, hyphens, and underscores"
    ),
];

router.post("/", authenticate, urlValidation, createShortUrl);
router.get("/my-urls", authenticate, getShortUrlStats);
router.delete("/:id", authenticate, deleteShortUrl);

export default router;
