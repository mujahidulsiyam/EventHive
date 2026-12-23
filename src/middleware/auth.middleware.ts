import jwt from "jsonwebtoken";
import type { Request, RequestHandler } from "express";
import type {
  AuthPayload,
  Role,
} from "../modules/auth/auth.interface.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const authenticate: RequestHandler = (
  req,
  res,
  next
) => {
  const authorization = req.get("Authorization")?.trim();

  if (!authorization) {
    return next(
      new AppError(401, "Authorization token required")
    );
  }

  const token = authorization.replace(/^Bearer\s+/i, "");

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !Number.isInteger(decoded.id) ||
      decoded.id <= 0 ||
      decoded.id > 2147483647 ||
      (decoded.role !== "attendee" &&
        decoded.role !== "organizer")
    ) {
      throw new Error("Invalid JWT payload");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
  } catch {
    return next(
      new AppError(401, "Invalid or expired token")
    );
  }

  next();
};

export const getAuthUser = (req: Request): AuthPayload => {
  if (!req.user) {
    throw new AppError(401, "Authorization token required");
  }

  return req.user;
};

export const authorize = (...roles: Role[]): RequestHandler => {
  return (req, res, next) => {
    const user = getAuthUser(req);

    if (!roles.includes(user.role)) {
      return next(new AppError(403, "Forbidden"));
    }

    next();
  };
};