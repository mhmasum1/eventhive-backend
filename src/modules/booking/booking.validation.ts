import type {
    BookingPayload,
} from "./booking.types.js";

export const validateBooking = (
    data: BookingPayload
): string | null => {
    if (!data || typeof data !== "object") {
        return "Booking data is required";
    }

    if (
        !Number.isInteger(data.event_id) ||
        data.event_id <= 0 ||
        data.event_id > 2147483647
    ) {
        return "Valid event ID is required";
    }

    if (
        !Number.isInteger(data.tickets_booked) ||
        data.tickets_booked <= 0 ||
        data.tickets_booked > 2147483647
    ) {
        return "Tickets must be a valid positive integer";
    }

    return null;
};