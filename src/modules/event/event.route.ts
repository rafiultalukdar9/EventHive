import { Router } from "express";
import { authMiddleware, authorizeRole } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";

const router = Router();

// Create Event
router.post("/", authMiddleware, authorizeRole("organizer"), eventController.createEvent);
// Get All Events
router.get("/", eventController.getAllEvents);
// Get Single Event
router.get("/:id", eventController.getSingleEvent);
// Update Event
router.patch("/:id", authMiddleware, authorizeRole("organizer"), eventController.updateEvent);
// Delete Event
router.delete("/:id", authMiddleware, authorizeRole("organizer"), eventController.deleteEvent);


export const eventRoute = router;