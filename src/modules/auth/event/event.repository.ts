import type { PoolClient } from "pg";
import { pool } from "../../../config/db.js";
import type {
  EventRecord,
  EventWithOrganizer,
} from "./event.interface.js";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

// Create event
export const insertEvent = async (
  input: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ]
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error("Failed to create event");
  }

  return event;
};

// Get all events with optional search
export const findEvents = async (
  search?: string
): Promise<EventRecord[]> => {
  if (search === undefined) {
    const result = await pool.query<EventRecord>(
      `SELECT * FROM events
       ORDER BY created_at DESC, id DESC`
    );

    return result.rows;
  }

  const result = await pool.query<EventRecord>(
    `SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC, id DESC`,
    [`%${search}%`]
  );

  return result.rows;
};

// Get single event with organizer information
export const findEventWithOrganizer = async (
  id: number
): Promise<EventWithOrganizer | undefined> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  return result.rows[0];
};

// Find and lock event during a transaction
export const lockEvent = async (
  client: PoolClient,
  id: number
): Promise<EventRecord | undefined> => {
  const result = await client.query<EventRecord>(
    `SELECT * FROM events
     WHERE id = $1
     FOR UPDATE`,
    [id]
  );

  return result.rows[0];
};

// Count confirmed tickets
export const countConfirmedTickets = async (
  client: PoolClient,
  id: number
): Promise<number> => {
  const result = await client.query<{ sold: number }>(
    `SELECT COALESCE(
      SUM(tickets_booked), 0
    )::integer AS sold
     FROM bookings
     WHERE event_id = $1
     AND status = 'confirmed'`,
    [id]
  );

  return result.rows[0]?.sold ?? 0;
};

// Update event dynamically
export const updateEvent = async (
  client: PoolClient,
  id: number,
  input: UpdateEventInput,
  availableSeats?: number
): Promise<EventRecord | undefined> => {
  const fields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ] as const;

  const assignments: string[] = [];
  const values: (string | number)[] = [];

  for (const field of fields) {
    const value = input[field];

    if (value !== undefined) {
      values.push(value);
      assignments.push(`${field} = $${values.length}`);
    }
  }

  if (availableSeats !== undefined) {
    values.push(availableSeats);

    assignments.push(
      `available_seats = $${values.length}`
    );
  }

  values.push(id);

  const result = await client.query<EventRecord>(
    `UPDATE events
     SET ${assignments.join(", ")}
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0];
};

// Delete event
export const removeEvent = async (
  client: PoolClient,
  id: number
): Promise<void> => {
  await client.query(
    "DELETE FROM events WHERE id = $1",
    [id]
  );
};

// Adjust available seats (used by Booking module)
export const adjustSeats = async (
  client: PoolClient,
  id: number,
  amount: number
): Promise<void> => {
  await client.query(
    `UPDATE events
     SET available_seats = available_seats + $1
     WHERE id = $2`,
    [amount, id]
  );
};