import { Response } from "express";
import { validationResult } from "express-validator";
import Message from "../models/Message";
import { AuthRequest } from "../types";
import {
  getPaginationParams,
  getPaginationSkip,
  formatPaginationResponse,
} from "../utils/pagination";

// @desc    Get messages for a room
// @route   GET /api/chat/rooms/:room/messages
// @access  Private
export const getRoomMessages = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const { room } = req.params;
    const { page, limit } = getPaginationParams(req);
    const skip = getPaginationSkip(page, limit);

    const total = await Message.countDocuments({ room });
    const messages = await Message.find({ room })
      .populate("sender", "username email")
      .sort({ createdAt: 1 }) // Sort ascending (oldest first) so latest messages are at the end of array
      .skip(skip)
      .limit(limit);

    const response = formatPaginationResponse(messages, total, page, limit);

    res.status(200).json({
      success: true,
      ...response,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching messages",
      error: error.message,
    });
  }
};

// @desc    Send a message
// @route   POST /api/chat/messages
// @access  Private
export const sendMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const { content, room } = req.body;

    const message = await Message.create({
      content,
      room: room || "general",
      sender: req.user.userId,
      readBy: [req.user.userId],
    });

    const populatedMessage = await Message.findById(message._id).populate(
      "sender",
      "username email"
    );

    // Emit socket event
    const io = req.app.get("io");
    io.to(room || "general").emit("newMessage", populatedMessage);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: populatedMessage,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error sending message",
      error: error.message,
    });
  }
};

// @desc    Delete a message
// @route   DELETE /api/chat/messages/:id
// @access  Private
export const deleteMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const message = await Message.findOne({ _id: req.params.id });

    if (!message) {
      res.status(404).json({
        success: false,
        message: "Message not found",
      });
      return;
    }

    // Check if user is the sender or admin
    if (
      message.sender.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      res.status(403).json({
        success: false,
        message: "You can only delete your own messages",
      });
      return;
    }

    await message.deleteOne();

    // Emit socket event
    const io = req.app.get("io");
    io.to(message.room).emit("messageDeleted", { messageId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error deleting message",
      error: error.message,
    });
  }
};
