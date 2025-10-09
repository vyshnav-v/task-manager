import { Request, Response } from "express";
import { validationResult } from "express-validator";
import ShortUrl from "../models/ShortUrl";
import { AuthRequest } from "../types";
import { sendNotificationToUsers } from "../utils/notifications";

// Generate random short code
const generateShortCode = (): string => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export const createShortUrl = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { originalUrl, customCode } = req.body;
    let shortCode = customCode;

    // Generate code if not provided
    if (!shortCode) {
      let isUnique = false;
      while (!isUnique) {
        shortCode = generateShortCode();
        const existing = await ShortUrl.findOne({ shortCode });
        if (!existing) isUnique = true;
      }
    } else {
      // Check if custom code is already taken
      const existing = await ShortUrl.findOne({ shortCode });
      if (existing) {
        res
          .status(400)
          .json({ success: false, message: "Short code already taken" });
        return;
      }
    }

    const shortUrl = await ShortUrl.create({
      originalUrl,
      shortCode,
      user: req.user?.userId,
    });

    // Send notification to users if created by admin
    if (req.user && req.user.role === "admin") {
      const io = req.app.get("io");
      await sendNotificationToUsers(
        {
          title: "New Short URL Created",
          message: `Admin created a new short URL: /s/${shortCode}`,
          type: "info",
          targetRole: "user",
          excludeUserId: req.user.userId,
        },
        io
      );
    }

    res.status(201).json({
      success: true,
      message: "Short URL created successfully",
      data: {
        ...shortUrl.toObject(),
        shortUrl: `${req.protocol}://${req.get("host")}/s/${shortCode}`,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error creating short URL",
      error: error.message,
    });
  }
};

export const redirectShortUrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { shortCode } = req.params;

    const shortUrl = await ShortUrl.findOne({ shortCode });

    if (!shortUrl) {
      res.status(404).json({ success: false, message: "Short URL not found" });
      return;
    }

    // Increment click count
    shortUrl.clicks += 1;
    await shortUrl.save();

    res.redirect(shortUrl.originalUrl);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error redirecting",
      error: error.message,
    });
  }
};

export const getShortUrlStats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const shortUrls = await ShortUrl.find({ user: req.user.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: shortUrls.length,
      data: shortUrls,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching URLs",
      error: error.message,
    });
  }
};

export const deleteShortUrl = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const shortUrl = await ShortUrl.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!shortUrl) {
      res.status(404).json({ success: false, message: "Short URL not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Short URL deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error deleting short URL",
      error: error.message,
    });
  }
};
