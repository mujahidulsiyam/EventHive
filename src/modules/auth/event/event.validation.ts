import { z } from "zod";

import { nonEmptyString,positiveInt, } from "../../../utils/validation";

export const createEventSchema = z.object({
  title: nonEmptyString,
  description: nonEmptyString,
  category: nonEmptyString,
  date: z.string().datetime({ offset: true }),
  location: nonEmptyString,
  total_seats: positiveInt,
  price: z
    .number()
    .finite()
    .min(0, "Price cannot be negative")
    .lt(1e16, "Price exceeds database limit")
    .refine(
      (value) => Number(value.toFixed(2)) === value,
      "Price must have at most 2 decimal places"
    ),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one updatable field is required"
  );

export const searchSchema = z.object({
  search: z.string().optional(),
});

export type CreateEventInput = z.infer<
  typeof createEventSchema
>;

export type UpdateEventInput = z.infer<
  typeof updateEventSchema
>;