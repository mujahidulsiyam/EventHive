import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthPayload } from "../modules/auth/auth.interface.js";

export const generateToken = (payload: AuthPayload): string => {
  return jwt.sign(
    {
      id: payload.id,
      role: payload.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as NonNullable<
        SignOptions["expiresIn"]
      >,
      algorithm: "HS256",
    }
  );
};