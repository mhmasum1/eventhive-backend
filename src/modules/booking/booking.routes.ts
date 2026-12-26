import { Router } from "express";

import { bookingController } from "./booking.controller.js";

import {
    authenticate,
    authorize,
} from "../../middleware/auth.middleware.js";

const router = Router();

// Create booking
router.post(
    "/",
    authenticate,
    authorize("attendee"),
    bookingController.createBooking
);

// Get attendee's own bookings
router.get(
    "/",
    authenticate,
    authorize("attendee"),
    bookingController.getMyBookings
);

export default router;