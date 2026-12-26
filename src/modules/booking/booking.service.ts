import { pool } from "../../config/db.js";

import type {
    Booking,
    BookingPayload,
} from "./booking.types.js";

// Create booking
const createBooking = async (
    payload: BookingPayload,
    attendeeId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock event row to prevent overbooking
        const eventResult = await client.query<{
            id: number;
            available_seats: number;
            is_upcoming: boolean;
        }>(
            `SELECT id,
                    available_seats,
                    date > CURRENT_TIMESTAMP AS is_upcoming
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [payload.event_id]
        );

        const event = eventResult.rows[0];

        if (!event) {
            await client.query("ROLLBACK");
            return { status: "event_not_found" as const };
        }

        if (!event.is_upcoming) {
            await client.query("ROLLBACK");
            return { status: "event_closed" as const };
        }

        if (event.available_seats < payload.tickets_booked) {
            await client.query("ROLLBACK");
            return {
                status: "insufficient_seats" as const,
            };
        }

        // Create booking and calculate total price
        const bookingResult = await client.query<Booking>(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            SELECT id, $2, $3::integer,
                   price * $3::integer,
                   'confirmed'
            FROM events
            WHERE id = $1
            RETURNING *`,
            [
                payload.event_id,
                attendeeId,
                payload.tickets_booked,
            ]
        );

        // Update available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [
                payload.tickets_booked,
                payload.event_id,
            ]
        );

        await client.query("COMMIT");

        return {
            status: "success" as const,
            data: bookingResult.rows[0]!,
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// Get attendee's bookings
const getMyBookings = async (
    attendeeId: number
): Promise<Booking[]> => {
    const result = await pool.query<Booking>(
        `SELECT *
         FROM bookings
         WHERE attendee_id = $1
         ORDER BY created_at DESC, id DESC`,
        [attendeeId]
    );

    return result.rows;
};

export const bookingService = {
    createBooking,
    getMyBookings,
};