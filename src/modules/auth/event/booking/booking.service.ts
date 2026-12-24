import { AppError } from "../../../../utils/AppError.js";
import { withTransaction } from "../../../../utils/transaction.js";
import type { AuthPayload } from "../../auth.interface.js";
import type { BookTicketsInput } from "./booking.validation.js";
import { lockEvent,adjustSeats } from "../event.repository.js";

import * as repository from "./booking.repository.js";

// Book event tickets
export const bookTickets = async (
  input: BookTicketsInput,
  user: AuthPayload
) => {
  return withTransaction(async (client) => {
    const event = await lockEvent(
      client,
      input.event_id
    );

    // 1. Check if event exists
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 2. Organizer cannot book their own event
    if (event.organizer_id === user.id) {
      throw new AppError(
        403,
        "Organizers cannot book their own events"
      );
    }

    // 3. Check event date
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Event has already started"
      );
    }

    // 4. Check available seats
    if (event.available_seats < input.tickets_booked) {
      throw new AppError(
        400,
        "Insufficient available seats for this event"
      );
    }

    // 5. Reduce available seats
    await adjustSeats(
      client,
      event.id,
      -input.tickets_booked
    );

    // 6. Create booking
    const booking = await repository.insertBooking(
      client,
      input,
      user.id
    );

    return booking;
  });
};

// Get authenticated user's bookings
export const listBookings = async (
  user: AuthPayload
) => {
  return repository.findUserBookings(user.id);
};

// Cancel booking
export const cancelBooking = async (
  id: number,
  user: AuthPayload
) => {
  return withTransaction(async (client) => {
    const existingBooking = await repository.findBooking(
      client,
      id
    );

    // 1. Check if booking exists
    if (!existingBooking) {
      throw new AppError(404, "Booking not found");
    }

    // 2. Check booking ownership
    if (existingBooking.attendee_id !== user.id) {
      throw new AppError(
        403,
        "Booking belongs to another user"
      );
    }

    // 3. Lock the related event
    const event = await lockEvent(
      client,
      existingBooking.event_id
    );

    if (!event) {
      throw new AppError(404, "Booking not found");
    }

    // 4. Lock and retrieve latest booking information
    const booking = await repository.lockBooking(
      client,
      id
    );

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== user.id) {
      throw new AppError(
        403,
        "Booking belongs to another user"
      );
    }

    // 5. Prevent cancelling twice
    if (booking.status === "cancelled") {
      throw new AppError(
        409,
        "Booking is already cancelled"
      );
    }

    // 6. Prevent cancellation after event starts
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel after the event has started"
      );
    }

    // 7. Update booking status
    const cancelledBooking =
      await repository.cancelBooking(client, id);

    // 8. Restore available seats
    await adjustSeats(
      client,
      event.id,
      booking.tickets_booked
    );

    return cancelledBooking;
  });
};