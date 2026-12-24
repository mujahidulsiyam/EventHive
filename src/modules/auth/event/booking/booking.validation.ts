import { z } from "zod";

import { positiveInt } from "../../../../utils/validation";

export const bookTicketsSchema = z.object({
  event_id: positiveInt,
  tickets_booked: positiveInt,
});

export type BookTicketsInput = z.infer<
  typeof bookTicketsSchema
>;