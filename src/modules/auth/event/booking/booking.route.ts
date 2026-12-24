import { Router } from "express";
import { authenticate } from "../../../../middleware/auth.middleware.js";
import { validate } from "../../../../middleware/validate.middleware.js";
import { idParams } from "../../../../utils/validation.js";
import { bookTicketsSchema } from "./booking.validation.js";
import * as controller from "./booking.controller.js";

const router = Router();

// Book tickets
router.post(
  "/",
  authenticate,
  validate(bookTicketsSchema),
  controller.bookTickets
);

// Get user's bookings
router.get(
  "/",
  authenticate,
  controller.listBookings
);

// Cancel booking
router.patch(
  "/:id/cancel",
  authenticate,
  validate(idParams, "params"),
  controller.cancelBooking
);

export default router;