import type { PoolClient } from "pg";
import { pool } from "../../../../config/db.js";
import type {
  BookingRecord,
  BookingListItem,
} from "./booking.interface.js";
import type { BookTicketsInput } from "./booking.validation.js";

// Create booking
export const insertBooking = async (
  client: PoolClient,
  input: BookTicketsInput,
  attendeeId: number
): Promise<BookingRecord> => {
  const result = await client.query<BookingRecord>(
    `INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status
    )
    SELECT id, $1, $2, price * $2::integer, 'confirmed'
    FROM events
    WHERE id = $3
    RETURNING *`,
    [
      attendeeId,
      input.tickets_booked,
      input.event_id,
    ]
  );

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Failed to create booking");
  }

  return booking;
};

// Get user's booking history
export const findUserBookings = async (
  attendeeId: number
): Promise<BookingListItem[]> => {
  const result = await pool.query<BookingListItem>(
    `SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', to_char(
          e.date AT TIME ZONE 'UTC',
          'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
        ),
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return result.rows;
};

// Find single booking
export const findBooking = async (
  client: PoolClient,
  id: number
): Promise<BookingRecord | undefined> => {
  const result = await client.query<BookingRecord>(
    "SELECT * FROM bookings WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Lock booking during transaction
export const lockBooking = async (
  client: PoolClient,
  id: number
): Promise<BookingRecord | undefined> => {
  const result = await client.query<BookingRecord>(
    `SELECT * FROM bookings
     WHERE id = $1
     FOR UPDATE`,
    [id]
  );

  return result.rows[0];
};

// Cancel booking
export const cancelBooking = async (
  client: PoolClient,
  id: number
): Promise<BookingRecord> => {
  const result = await client.query<BookingRecord>(
    `UPDATE bookings
     SET status = 'cancelled'
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Failed to cancel booking");
  }

  return booking;
};