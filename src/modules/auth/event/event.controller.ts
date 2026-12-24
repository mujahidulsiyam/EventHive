import type { RequestHandler } from "express";
import { sendResponse } from "../../../utils/sendResponse.js";
import { getAuthUser } from "../../../middleware/auth.middleware.js";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";
import * as service from "./event.service.js";

// Create event
export const createEvent: RequestHandler = async (
  req,
  res
) => {
  const input = res.locals.body as CreateEventInput;
  const user = getAuthUser(req);

  const event = await service.createEvent(input, user);

  sendResponse(
    res,
    201,
    "Event created successfully",
    event
  );
};

// Get all events
export const listEvents: RequestHandler = async (
  req,
  res
) => {
  const { search } = res.locals.query as {
    search?: string;
  };

  const events = await service.listEvents(search);

  sendResponse(
    res,
    200,
    "Events retrieved successfully",
    events
  );
};

// Get single event
export const getEvent: RequestHandler = async (
  req,
  res
) => {
  const { id } = res.locals.params as {
    id: number;
  };

  const event = await service.getEvent(id);

  sendResponse(
    res,
    200,
    "Event retrieved successfully",
    event
  );
};

// Update event
export const updateEvent: RequestHandler = async (
  req,
  res
) => {
  const { id } = res.locals.params as {
    id: number;
  };

  const input = res.locals.body as UpdateEventInput;
  const user = getAuthUser(req);

  const event = await service.updateEvent(id, input, user);

  sendResponse(
    res,
    200,
    "Event updated successfully",
    event
  );
};

// Delete event
export const deleteEvent: RequestHandler = async (
  req,
  res
) => {
  const { id } = res.locals.params as {
    id: number;
  };

  const user = getAuthUser(req);

  await service.deleteEvent(id, user);

  sendResponse(
    res,
    200,
    "Event deleted successfully",
    null
  );
};