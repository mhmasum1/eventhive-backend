import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { bookingService } from "./booking.service.js";
import { validateBooking } from "./booking.validation.js";

// Create booking
const createBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const validationError = validateBooking(req.body);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const result = await bookingService.createBooking(
            req.body,
            req.user!.userId
        );

        if (result.status === "event_not_found") {
            res.status(404).json({
                success: false,
                message: "Event not found",
            });
            return;
        }

        if (result.status === "event_closed") {
            res.status(400).json({
                success: false,
                message: "Booking is closed for this event",
            });
            return;
        }

        if (result.status === "insufficient_seats") {
            res.status(400).json({
                success: false,
                message: "Insufficient available seats",
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: result.data,
        });
    } catch (error) {
        next(error);
    }
};

// Get attendee's bookings
const getMyBookings = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const bookings = await bookingService.getMyBookings(
            req.user!.userId
        );

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: bookings,
        });
    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    createBooking,
    getMyBookings,
};