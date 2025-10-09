import express from "express";
import { body } from "express-validator";
import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

router.use(authenticate);

const eventValidation = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("startDate").isISO8601().withMessage("Valid start date required"),
  body("endDate").isISO8601().withMessage("Valid end date required"),
  body("description").optional().trim(),
  body("location").optional().trim(),
];

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/", eventValidation, createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;
