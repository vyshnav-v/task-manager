import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/cartController";
import { authenticate } from "../middleware/auth";

const router = express.Router();

router.use(authenticate);

router.get("/", getCart);
router.post("/", addToCart); // Changed from /items to /
router.put("/:id", updateCartItem);
router.delete("/:id", removeFromCart);
router.delete("/clear", clearCart);

export default router;
