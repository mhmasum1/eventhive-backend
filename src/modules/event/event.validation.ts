import type { EventPayload } from "./event.types.js";

export const validateEvent = (
    data: EventPayload
): string | null => {
    if (!data || typeof data !== "object") {
        return "Event data is required";
    }

    if (typeof data.title !== "string" || !data.title.trim()) {
        return "Event title is required";
    }

    if (
        typeof data.description !== "string" ||
        !data.description.trim()
    ) {
        return "Event description is required";
    }

    if (
        typeof data.category !== "string" ||
        !data.category.trim()
    ) {
        return "Event category is required";
    }

    if (
        typeof data.date !== "string" ||
        Number.isNaN(Date.parse(data.date))
    ) {
        return "Valid event date is required";
    }

    if (
        typeof data.location !== "string" ||
        !data.location.trim()
    ) {
        return "Event location is required";
    }

    if (
        !Number.isInteger(data.total_seats) ||
        data.total_seats <= 0 ||
        data.total_seats > 2147483647
    ) {
        return "Total seats must be a valid positive integer";
    }

    if (
        typeof data.price !== "number" ||
        !Number.isFinite(data.price) ||
        data.price < 0 ||
        data.price > 9999999999.99
    ) {
        return "Invalid event price";
    }

    return null;
};