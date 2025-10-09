import express from "express";
import { body } from "express-validator";
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

const postValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title too long"),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("excerpt")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Excerpt too long"),
  body("published").optional().isBoolean(),
  body("tags").optional().isArray(),
];

router.get("/", getPosts);
router.get("/:id", getPost);
router.post("/", authenticate, postValidation, createPost);
router.put("/:id", authenticate, updatePost);
router.delete("/:id", authenticate, deletePost);

export default router;
