import { Router } from "express";
import { authMiddleware, authorizeRole } from "../../middleware/auth.middleware";

const router = Router();

// Create Event
router.post("/", authMiddleware, authorizeRole("organizer"), eventController.createEvent);

export const eventRoute = router;