import express from "express";
import { body } from "express-validator";
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const taskValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ max: 200 })
    .withMessage("Task title cannot exceed 200 characters"),
  body("description").optional().trim(),
  body("status")
    .optional()
    .isIn(["pending", "in-progress", "completed"])
    .withMessage("Status must be pending, in-progress, or completed"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be low, medium, or high"),
  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid date"),
  body("category")
    .optional()
    .isMongoId()
    .withMessage("Please provide a valid category ID"),
];

// Routes
router.route("/").get(getTasks).post(taskValidation, createTask);

router.route("/:id").get(getTask).put(updateTask).delete(deleteTask);

export default router;
