import Notification from "../models/Notification";
import User from "../models/User";
import type { Server as SocketIOServer } from "socket.io";

/**
 * Send notifications to users based on role
 */
export const sendNotificationToUsers = async (
  params: {
    title: string;
    message: string;
    type: "info" | "success" | "warning" | "error";
    targetRole?: "user" | "admin" | "all";
    excludeUserId?: string;
  },
  io?: SocketIOServer
) => {
  try {
    const { title, message, type, targetRole = "all", excludeUserId } = params;

    // Build user query
    const userQuery: any = {};
    if (targetRole !== "all") {
      userQuery.role = targetRole;
    }
    if (excludeUserId) {
      userQuery._id = { $ne: excludeUserId };
    }

    // Get target users
    const users = await User.find(userQuery).select("_id");
    const userIds = users.map((u) => u._id);

    // Create notifications for all target users
    const notificationsData = userIds.map((userId) => ({
      user: userId,
      title,
      message,
      type,
      read: false,
    }));

    if (notificationsData.length > 0) {
      const createdNotifications =
        await Notification.insertMany(notificationsData);
      console.log(
        `✅ Sent ${notificationsData.length} notifications: ${title}`
      );

      // Emit real-time notification via Socket.io if io is available
      if (io && Array.isArray(createdNotifications)) {
        createdNotifications.forEach((notification: any, index: number) => {
          if (userIds[index]) {
            const userId = userIds[index].toString();
            // Emit to user's personal notification room
            io.to(`user-${userId}`).emit("newNotification", notification);
          }
        });
        console.log(`📡 Emitted real-time notifications via Socket.io`);
      }
    }

    return notificationsData.length;
  } catch (error) {
    console.error("Error sending notifications:", error);
    return 0;
  }
};
