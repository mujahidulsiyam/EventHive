import { AppError } from "../../../utils/AppError.js";
import { withTransaction } from "../../../utils/transaction.js";
import type { AuthPayload } from "../auth.interface.js";
import type { EventRecord } from "./event.interface.js";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";
import * as repository from "./event.repository.js";

// Check event ownership
const requireOwner = (
  event: EventRecord,
  user: AuthPayload
): void => {
  if (
    user.role !== "organizer" ||
    event.organizer_id !== user.id
  ) {
    throw new AppError(
      403,
      "Only the event organizer can modify this event"
    );
  }
};

// Create event
export const createEvent = async (
  input: CreateEventInput,
  user: AuthPayload
) => {
  if (user.role !== "organizer") {
    throw new AppError(
      403,
      "Only organizers can create events"
    );
  }

  return repository.insertEvent(input, user.id);
};

// Get all events
export const listEvents = async (search?: string) => {
  return repository.findEvents(search);
};

// Get single event
export const getEvent = async (id: number) => {
  const event = await repository.findEventWithOrganizer(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

// Update event
export const updateEvent = async (
  id: number,
  input: UpdateEventInput,
  user: AuthPayload
) => {
  return withTransaction(async (client) => {
    const event = await repository.lockEvent(client, id);

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    requireOwner(event, user);

    let availableSeats: number | undefined;

    if (input.total_seats !== undefined) {
      const sold = await repository.countConfirmedTickets(
        client,
        id
      );

      availableSeats = input.total_seats - sold;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold"
        );
      }
    }

    const updatedEvent = await repository.updateEvent(
      client,
      id,
      input,
      availableSeats
    );

    if (!updatedEvent) {
      throw new AppError(404, "Event not found");
    }

    return updatedEvent;
  });
};

// Delete event
export const deleteEvent = async (
  id: number,
  user: AuthPayload
): Promise<void> => {
  await withTransaction(async (client) => {
    const event = await repository.lockEvent(client, id);

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    requireOwner(event, user);

    const sold = await repository.countConfirmedTickets(
      client,
      id
    );

    if (sold > 0) {
      throw new AppError(
        400,
        "Cannot delete an event with confirmed bookings"
      );
    }

    await repository.removeEvent(client, id);
  });
};