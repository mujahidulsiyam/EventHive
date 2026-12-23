import { z } from "zod";

export const positiveInt = z
  .number()
  .int()
  .min(1, "Must be at least 1")
  .max(2147483647);

export const nonEmptyString = z
  .string()
  .trim()
  .min(1, "Required");

export const idParams = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Invalid id")
    .transform(Number)
    .pipe(positiveInt),
});