import { Router } from "express";

import { authenticate,authorize } from "../../../middleware/auth.middleware.js";

import { validate } from "../../../middleware/validate.middleware.js";
import { idParams } from "../../../utils/validation.js";
import {
  createEventSchema,
  updateEventSchema,
  searchSchema,
} from "./event.validation.js";
import * as controller from "./event.controller.js";

const router = Router();

// Create event
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validate(createEventSchema),
  controller.createEvent
);

// Get all events
router.get(
  "/",
  validate(searchSchema, "query"),
  controller.listEvents
);

// Get single event
router.get(
  "/:id",
  validate(idParams, "params"),
  controller.getEvent
);

// Update event
router.patch(
  "/:id",
  authenticate,
  validate(idParams, "params"),
  validate(updateEventSchema),
  controller.updateEvent
);

// Delete event
router.delete(
  "/:id",
  authenticate,
  validate(idParams, "params"),
  controller.deleteEvent
);

export default router;