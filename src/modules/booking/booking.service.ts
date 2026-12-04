import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { ICreateBooking } from "./booking.interface";

interface ICreateBookingData extends ICreateBooking {
    attendee_id: number;
}

const createBookingIntoDB = async (payLoad: ICreateBookingData) => {

    const { event_id, tickets_booked, attendee_id } = payLoad;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [event_id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (event.organizer_id === attendee_id) {
            throw new AppError(403, "You cannot book your own event");
        }

        if (new Date(event.date) <= new Date()) {
            throw new AppError(400, "This event has already passed");
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError(400, "Insufficient available seats for this event");
        }

        await client.query(
            `UPDATE events
            SET available_seats = available_seats - $1,
                updated_at = NOW()
            WHERE id = $2`,
            [tickets_booked, event_id]
        );

        const bookingResult = await client.query(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4::NUMERIC * $3::INTEGER, 'confirmed')
            RETURNING *`,
            [event_id, attendee_id, tickets_booked, event.price]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// Get My Bookings implement
const getMyBookingsFromDB = async (attendee_id: number) => {
    const result = await pool.query(
        `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY b.created_at DESC`,
        [attendee_id]
    );

    return result.rows;
};


// Cancel Booking
const cancelBookingIntoDB = async ( booking_id: number, attendee_id: number ) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const bookingResult = await client.query(
            `SELECT
                b.*,
                e.date AS event_date
            FROM bookings b
            JOIN events e ON b.event_id = e.id
            WHERE b.id = $1
            FOR UPDATE OF b, e`,
            [booking_id]
        );

        if (bookingResult.rows.length === 0) {
            throw new AppError(404, "Booking not found");
        }

        const booking = bookingResult.rows[0];

        if (booking.attendee_id !== attendee_id) {
            throw new AppError(403, "You cannot cancel this booking");
        }

        if (booking.status === "cancelled") {
            throw new AppError(409, "Booking is already cancelled");
        }

        if (new Date(booking.event_date) <= new Date()) {
            throw new AppError(400, "Cannot cancel booking after event has started");
        }

        const updatedBooking = await client.query(
            `UPDATE bookings
            SET status = 'cancelled',
                updated_at = NOW()
            WHERE id = $1
            RETURNING *`,
            [booking_id]
        );

        await client.query(
            `UPDATE events
            SET available_seats = available_seats + $1,
                updated_at = NOW()
            WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


export const bookingService = {
    createBookingIntoDB,
    getMyBookingsFromDB,
    cancelBookingIntoDB,
};