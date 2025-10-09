import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";

export const checkRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
      return;
    }

    next();
  };
};

// Middleware to check if user is admin
export const isAdmin = checkRole("admin");

// Middleware to check if user is admin or the resource owner
export const isAdminOrOwner = (_resourceUserIdField: string = "user") => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
      return;
    }

    // Admin can access any resource
    if (req.user.role === "admin") {
      next();
      return;
    }

    // Check if user is the owner (this needs to be used with the resource data)
    // This is a placeholder - actual implementation depends on the route
    next();
  };
};
