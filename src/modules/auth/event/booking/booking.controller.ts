import type { RequestHandler } from "express";
import { sendResponse } from "../../../../utils/sendResponse.js";
import { getAuthUser } from "../../../../middleware/auth.middleware.js";
import type { BookTicketsInput } from "./booking.validation.js";
import * as service from "./booking.service.js";

// Book tickets
export const bookTickets: RequestHandler = async (
  req,
  res
) => {
  const input = res.locals.body as BookTicketsInput;
  const user = getAuthUser(req);

  const booking = await service.bookTickets(input, user);

  sendResponse(
    res,
    201,
    "Tickets booked successfully",
    booking
  );
};

// Get user's bookings
export const listBookings: RequestHandler = async (
  req,
  res
) => {
  const user = getAuthUser(req);

  const bookings = await service.listBookings(user);

  sendResponse(
    res,
    200,
    "Bookings retrieved successfully",
    bookings
  );
};

// Cancel booking
export const cancelBooking: RequestHandler = async (
  req,
  res
) => {
  const { id } = res.locals.params as {
    id: number;
  };

  const user = getAuthUser(req);

  const booking = await service.cancelBooking(id, user);

  sendResponse(
    res,
    200,
    "Booking cancelled successfully",
    booking
  );
};