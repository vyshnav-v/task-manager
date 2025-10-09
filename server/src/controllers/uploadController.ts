import { Response } from "express";
import fs from "fs";
import path from "path";
import Upload from "../models/Upload";
import { AuthRequest } from "../types";
import { sendNotificationToUsers } from "../utils/notifications";

export const uploadFile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: "No file uploaded" });
      return;
    }

    const { title, description } = req.body;

    const upload = await Upload.create({
      title,
      description,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      user: req.user.userId,
    });

    // Convert path to URL format (forward slashes)
    const url = `/uploads/${req.file.filename}`;

    // Send notification to users if uploaded by admin
    if (req.user.role === "admin") {
      const io = req.app.get("io");
      await sendNotificationToUsers(
        {
          title: "New File Uploaded",
          message: `Admin uploaded a new file: ${title || req.file.originalname}`,
          type: "info",
          targetRole: "user",
          excludeUserId: req.user.userId,
        },
        io
      );
    }

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      data: {
        ...upload.toObject(),
        url, // Add url field for frontend
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error uploading file",
      error: error.message,
    });
  }
};

export const getUploads = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const uploads = await Upload.find({ user: req.user.userId }).sort({
      createdAt: -1,
    });

    // Add url field to each upload (convert backslashes to forward slashes)
    const uploadsWithUrl = uploads.map((upload) => ({
      ...upload.toObject(),
      url: `/uploads/${upload.filename}`,
    }));

    res.status(200).json({
      success: true,
      count: uploads.length,
      data: uploadsWithUrl,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error fetching uploads",
      error: error.message,
    });
  }
};

export const downloadFile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const upload = await Upload.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!upload) {
      res.status(404).json({ success: false, message: "File not found" });
      return;
    }

    const filePath = path.resolve(upload.path);

    if (!fs.existsSync(filePath)) {
      res
        .status(404)
        .json({ success: false, message: "File not found on server" });
      return;
    }

    res.download(filePath, upload.originalName);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error downloading file",
      error: error.message,
    });
  }
};

export const deleteFile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const upload = await Upload.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!upload) {
      res.status(404).json({ success: false, message: "File not found" });
      return;
    }

    // Delete file from filesystem
    if (fs.existsSync(upload.path)) {
      fs.unlinkSync(upload.path);
    }

    // Delete from database
    await upload.deleteOne();

    res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Error deleting file",
      error: error.message,
    });
  }
};
