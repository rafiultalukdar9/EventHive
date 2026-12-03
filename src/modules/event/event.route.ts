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


export const eventRoute = router;