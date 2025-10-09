import express from "express";
import { body } from "express-validator";
import {
  getRoomMessages,
  sendMessage,
  deleteMessage,
} from "../controllers/chatController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const messageValidation = [
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Message content is required")
    .isLength({ max: 2000 })
    .withMessage("Message cannot exceed 2000 characters"),
  body("room").optional().trim(),
];

router.get("/rooms/:room/messages", getRoomMessages);
router.post("/messages", messageValidation, sendMessage);
router.delete("/messages/:id", deleteMessage);

export default router;
