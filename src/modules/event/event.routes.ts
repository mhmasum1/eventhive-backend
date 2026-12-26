import { Router } from "express";

import { eventController } from "./event.controller.js";

import {
    authenticate,
    authorize,
} from "../../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

// Organizer-only routes
router.post(
    "/",
    authenticate,
    authorize("organizer"),
    eventController.createEvent
);

router.put(
    "/:id",
    authenticate,
    authorize("organizer"),
    eventController.updateEvent
);

router.delete(
    "/:id",
    authenticate,
    authorize("organizer"),
    eventController.deleteEvent
);

export default router;