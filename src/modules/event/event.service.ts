import { pool } from "../../config/db.js";

import type {
    Event,
    EventPayload,
} from "./event.types.js";

// Create event
const createEvent = async (
    payload: EventPayload,
    organizerId: number
): Promise<Event> => {
    const result = await pool.query<Event>(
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
            payload.title.trim(),
            payload.description.trim(),
            payload.category.trim(),
            new Date(payload.date),
            payload.location.trim(),
            payload.total_seats,
            payload.price,
            organizerId,
        ]
    );

    return result.rows[0]!;
};

// Get all events
const getAllEvents = async (): Promise<Event[]> => {
    const result = await pool.query<Event>(
        `SELECT * FROM events
         ORDER BY date ASC, id ASC`
    );

    return result.rows;
};

// Get single event
const getEventById = async (
    eventId: number
): Promise<Event | null> => {
    const result = await pool.query<Event>(
        `SELECT * FROM events WHERE id = $1`,
        [eventId]
    );

    return result.rows[0] ?? null;
};

// Update event
const updateEvent = async (
    eventId: number,
    organizerId: number,
    payload: EventPayload
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const existingResult = await client.query<Event>(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [eventId]
        );

        const existingEvent = existingResult.rows[0];

        if (!existingEvent) {
            await client.query("ROLLBACK");
            return { status: "not_found" as const };
        }

        if (existingEvent.organizer_id !== organizerId) {
            await client.query("ROLLBACK");
            return { status: "forbidden" as const };
        }

        const bookedSeats =
            existingEvent.total_seats -
            existingEvent.available_seats;

        if (payload.total_seats < bookedSeats) {
            await client.query("ROLLBACK");
            return { status: "invalid_seats" as const };
        }

        const availableSeats =
            payload.total_seats - bookedSeats;

        const result = await client.query<Event>(
            `UPDATE events
             SET title = $1,
                 description = $2,
                 category = $3,
                 date = $4,
                 location = $5,
                 total_seats = $6,
                 available_seats = $7,
                 price = $8,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $9
             RETURNING *`,
            [
                payload.title.trim(),
                payload.description.trim(),
                payload.category.trim(),
                new Date(payload.date),
                payload.location.trim(),
                payload.total_seats,
                availableSeats,
                payload.price,
                eventId,
            ]
        );

        await client.query("COMMIT");

        return {
            status: "success" as const,
            data: result.rows[0]!,
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// Delete event
const deleteEvent = async (
    eventId: number,
    organizerId: number
) => {
    const result = await pool.query(
        `DELETE FROM events
         WHERE id = $1 AND organizer_id = $2
         RETURNING id`,
        [eventId, organizerId]
    );

    if (result.rows.length > 0) {
        return { status: "success" as const };
    }

    const existingEvent = await getEventById(eventId);

    if (!existingEvent) {
        return { status: "not_found" as const };
    }

    return { status: "forbidden" as const };
};

export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};