import express, { Application, Request, Response } from "express";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import connectDB from "./config/database";

// Import middleware
import { errorHandler, notFound } from "./middleware/errorHandler";
import { apiLimiter } from "./middleware/rateLimiter";

// Import routes
import authRoutes from "./routes/auth";
import taskRoutes from "./routes/tasks";
import categoryRoutes from "./routes/categories";
import notificationRoutes from "./routes/notifications";
import chatRoutes from "./routes/chat";
import postRoutes from "./routes/posts";
import productRoutes from "./routes/products";
import eventRoutes from "./routes/events";
import uploadRoutes from "./routes/uploads";
import cartRoutes from "./routes/cart";
import urlRoutes from "./routes/urls";
import dashboardRoutes from "./routes/dashboard";
import { redirectShortUrl } from "./controllers/urlController";

dotenv.config();

const app: Application = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Apply rate limiting to all API routes
app.use("/api", apiLimiter);

// Make io accessible to routes
app.set("io", io);

// Basic health check route
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "Task Manager API is running",
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/products", productRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/urls", urlRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Short URL redirect (outside /api namespace)
app.get("/s/:shortCode", redirectShortUrl);

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log(` User connected: ${socket.id}`);

  // Join user's personal notification room
  socket.on("joinNotificationRoom", (userId: string) => {
    const room = `user-${userId}`;
    socket.join(room);
    console.log(`User ${socket.id} joined notification room: ${room}`);
  });

  // Join a chat room
  socket.on("joinRoom", (room: string) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  // Leave a room
  socket.on("leaveRoom", (room: string) => {
    socket.leave(room);
    console.log(`User ${socket.id} left room: ${room}`);
  });

  // Handle typing indicator
  socket.on("typing", (data: { room: string; username: string }) => {
    socket.to(data.room).emit("userTyping", data);
  });

  socket.on("stopTyping", (data: { room: string; username: string }) => {
    socket.to(data.room).emit("userStopTyping", data);
  });

  socket.on("disconnect", () => {
    console.log(` User disconnected: ${socket.id}`);
  });
});

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || "development"}`);
});

export { io };
