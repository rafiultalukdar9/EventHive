import type { Request, Response, NextFunction } from "express";
import AppError from "../../utils/appError";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { event_id, tickets_booked } = req.body ?? {};

        if (
            !Number.isInteger(event_id) ||
            event_id <= 0 ||
            !Number.isInteger(tickets_booked) ||
            tickets_booked <= 0
        ) {
            throw new AppError(400, "Invalid event_id or tickets_booked");
        }

        const result = await bookingService.createBookingIntoDB({
            event_id,
            tickets_booked,
            attendee_id: req.user!.id,
        });

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};

// Get My Bookings implement
const getMyBookings = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const result = await bookingService.getMyBookingsFromDB(
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};



// Cancel Booking
const cancelBooking = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const booking_id = Number(req.params.id);

        if (!Number.isInteger(booking_id) || booking_id <= 0) {
            throw new AppError(400, "Invalid booking ID");
        }

        const result = await bookingService.cancelBookingIntoDB(
            booking_id,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};



export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking,
};