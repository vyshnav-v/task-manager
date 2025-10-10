import { Response } from "express";
import { validationResult } from "express-validator";
import Post from "../models/Post";
import { AuthRequest } from "../types";
import {
  getPaginationParams,
  getPaginationSkip,
  formatPaginationResponse,
} from "../utils/pagination";
import { sendNotificationToUsers } from "../utils/notifications";
import User from "../models/User";

export const getPosts = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { page, limit, sort, order } = getPaginationParams(req);
    const skip = getPaginationSkip(page, limit);

    const filter: any = { published: true };
    if (req.query.author) filter.author = req.query.author;
    if (req.query.tag) filter.tags = req.query.tag;

    const total = await Post.countDocuments(filter);
    const posts = await Post.find(filter)
      .populate("author", "username email")
      .sort({ [sort]: order === "asc" ? 1 : -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    const response = formatPaginationResponse(posts, total, page, limit);
    res.status(200).json({ success: true, ...response });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching posts",
      error: error.message,
    });
  }
};

export const getPost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "author",
      "username email"
    );
    if (!post) {
      res.status(404).json({ success: false, message: "Post not found" });
      return;
    }
    res.status(200).json({ success: true, data: post });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching post",
      error: error.message,
    });
  }
};

export const createPost = async (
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

    const post = await Post.create({ ...req.body, author: req.user.userId });
    const populatedPost = await Post.findById(post._id).populate(
      "author",
      "username email"
    );

    // Get author username for notification
    const author = await User.findById(req.user.userId).select("username");
    const authorName = author?.username || "Someone";

    // Send notification to all users (except the author)
    const io = req.app.get("io");
    await sendNotificationToUsers(
      {
        title: "New Blog Post",
        message: `${authorName} published a new blog post: ${req.body.title}`,
        type: "info",
        targetRole: "all",
        excludeUserId: req.user.userId,
      },
      io
    );

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: populatedPost,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error creating post",
      error: error.message,
    });
  }
};

export const updatePost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const post = await Post.findOne({
      _id: req.params.id,
      author: req.user.userId,
    });
    if (!post) {
      res
        .status(404)
        .json({ success: false, message: "Post not found or unauthorized" });
      return;
    }

    const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("author", "username email");
    res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: updatedPost,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error updating post",
      error: error.message,
    });
  }
};

export const deletePost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const post = await Post.findOneAndDelete({
      _id: req.params.id,
      author: req.user.userId,
    });
    if (!post) {
      res
        .status(404)
        .json({ success: false, message: "Post not found or unauthorized" });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Post deleted successfully" });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error deleting post",
      error: error.message,
    });
  }
};
