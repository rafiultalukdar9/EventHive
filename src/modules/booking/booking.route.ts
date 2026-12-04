import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

// Create Booking
router.post("/", authMiddleware, bookingController.createBooking);
// Get My Bookings
router.get("/", authMiddleware, bookingController.getMyBookings);
// Cancel Booking
router.patch("/:id/cancel", authMiddleware, bookingController.cancelBooking);

export const bookingRoute = router;