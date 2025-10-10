import { Response } from "express";
import Task from "../models/Task";
import Category from "../models/Category";
import Product from "../models/Product";
import Post from "../models/Post";
import Event from "../models/Event";
import ShortUrl from "../models/ShortUrl";
import { AuthRequest } from "../types";

export const getDashboardStats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    // Task statistics
    const totalTasks = await Task.countDocuments({ user: req.user.userId });
    const completedTasks = await Task.countDocuments({
      user: req.user.userId,
      status: "completed",
    });
    const inProgressTasks = await Task.countDocuments({
      user: req.user.userId,
      status: "in-progress",
    });
    const pendingTasks = await Task.countDocuments({
      user: req.user.userId,
      status: "pending",
    });

    // Tasks by priority
    const highPriorityTasks = await Task.countDocuments({
      user: req.user.userId,
      priority: "high",
    });
    const mediumPriorityTasks = await Task.countDocuments({
      user: req.user.userId,
      priority: "medium",
    });
    const lowPriorityTasks = await Task.countDocuments({
      user: req.user.userId,
      priority: "low",
    });

    // Tasks by category
    const tasksByCategory = await Task.aggregate([
      { $match: { user: req.user.userId } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          categoryName: { $ifNull: ["$categoryInfo.name", "Uncategorized"] },
          count: 1,
        },
      },
    ]);

    // Recent tasks
    const recentTasks = await Task.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("category", "name color");

    // Total categories
    const totalCategories = await Category.countDocuments({
      user: req.user.userId,
    });

    // Other statistics (Products, Posts, Events, URLs)
    const totalProducts = await Product.countDocuments();
    const totalPosts = await Post.countDocuments({ published: true });
    const totalEvents = await Event.countDocuments({ user: req.user.userId });
    const totalUrls = await ShortUrl.countDocuments({ user: req.user.userId });

    res.status(200).json({
      success: true,
      data: {
        // Flattened structure to match frontend expectations
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        totalProducts,
        totalPosts,
        totalEvents,
        totalUrls,
        recentTasks,
        // Additional nested data for advanced features
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          inProgress: inProgressTasks,
          pending: pendingTasks,
          completionRate:
            totalTasks > 0
              ? Math.round((completedTasks / totalTasks) * 100)
              : 0,
        },
        priority: {
          high: highPriorityTasks,
          medium: mediumPriorityTasks,
          low: lowPriorityTasks,
        },
        categories: {
          total: totalCategories,
          byCategory: tasksByCategory,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard stats",
      error: error.message,
    });
  }
};
