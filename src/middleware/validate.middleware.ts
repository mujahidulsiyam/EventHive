import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

type ValidationSource = "body" | "params" | "query";

export const validate = (
  schema: ZodType,
  source: ValidationSource = "body"
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.map(String).join(".") || source,
        message: issue.message,
      }));

      return next(
        new AppError(400, "Validation Error", errors)
      );
    }

    res.locals[source] = result.data;

    next();
  };
};