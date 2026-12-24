import express, { type Application } from "express";

import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "../src/modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js"

import { notFound } from "./middleware/notFound.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

export const app = express();

// Application middleware
app.disable("x-powered-by");
app.use(express.json());

// Application routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

