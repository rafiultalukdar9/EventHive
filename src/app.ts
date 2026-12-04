import express, { type Application, type Request, type Response } from "express";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import AppError from "./utils/appError";

const app: Application = express();

app.use(express.json());

// Auth routes
app.use("/api/v1/auth", authRoute);
// Event routes
app.use("/api/v1/events", eventRoute);
// Booking routes
app.use("/api/v1/bookings", bookingRoute);

// Root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
    author: "Rafiul Talukdar",
  });
});

app.use((req, res, next) => {
  next(new AppError(404, "Route not found"));
});

app.use(globalErrorHandler);

export default app;