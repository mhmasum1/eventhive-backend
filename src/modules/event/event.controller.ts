import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { eventService } from "./event.service.js";
import { validateEvent } from "./event.validation.js";

// Validate event ID
const parseEventId = (value: unknown): number | null => {
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        return null;
    }

    const id = Number(value);

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return null;
    }

    return id;
};

// Create event
const createEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const validationError = validateEvent(req.body);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const event = await eventService.createEvent(
            req.body,
            req.user!.userId
        );

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event,
        });
    } catch (error) {
        next(error);
    }
};

// Get all events
const getAllEvents = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const events = await eventService.getAllEvents();

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: events,
        });
    } catch (error) {
        next(error);
    }
};

// Get single event
const getEventById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const eventId = parseEventId(req.params.id);

        if (eventId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
            return;
        }

        const event = await eventService.getEventById(eventId);

        if (!event) {
            res.status(404).json({
                success: false,
                message: "Event not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: event,
        });
    } catch (error) {
        next(error);
    }
};

// Update event
const updateEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const eventId = parseEventId(req.params.id);

        if (eventId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
            return;
        }

        const validationError = validateEvent(req.body);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const result = await eventService.updateEvent(
            eventId,
            req.user!.userId,
            req.body
        );

        if (result.status === "not_found") {
            res.status(404).json({
                success: false,
                message: "Event not found",
            });
            return;
        }

        if (result.status === "forbidden") {
            res.status(403).json({
                success: false,
                message: "You can only update your own events",
            });
            return;
        }

        if (result.status === "invalid_seats") {
            res.status(400).json({
                success: false,
                message: "Total seats cannot be less than booked seats",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result.data,
        });
    } catch (error) {
        next(error);
    }
};

// Delete event
const deleteEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const eventId = parseEventId(req.params.id);

        if (eventId === null) {
            res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
            return;
        }

        const result = await eventService.deleteEvent(
            eventId,
            req.user!.userId
        );

        if (result.status === "not_found") {
            res.status(404).json({
                success: false,
                message: "Event not found",
            });
            return;
        }

        if (result.status === "forbidden") {
            res.status(403).json({
                success: false,
                message: "You can only delete your own events",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};