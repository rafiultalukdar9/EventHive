import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { ICreateEvent, IUpdateEvent } from "./event.interface";

interface ICreateEventData extends ICreateEvent {
    organizer_id: number;
}


// Create Event
const createEventIntoDB = async (payLoad: ICreateEventData) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id,
    } = payLoad;

    const result = await pool.query(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizer_id,
        ]
    );

    return result.rows[0];
};


// Get All Events
const getAllEventsFromDB = async (search?: string) => {
    const searchPattern = search ? `%${search}%` : null;

    const result = await pool.query(
        `SELECT * FROM events
        WHERE ($1::text IS NULL
        OR title ILIKE $1
        OR description ILIKE $1)
        ORDER BY created_at DESC`,
        [searchPattern]
    );

    return result.rows;
};


// Get Single Event
const getSingleEventFromDB = async (id: number) => {
    const result = await pool.query(
        `SELECT events.*,
            json_build_object(
                'id', users.id,
                'name', users.name,
                'email', users.email
            ) AS organizer
        FROM events
        JOIN users ON events.organizer_id = users.id
        WHERE events.id = $1`,
        [id]
    );

    return result.rows[0];
};



// Update Event
const updateEventIntoDB = async (id: number, organizer_id: number, payLoad: IUpdateEvent) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (event.organizer_id !== organizer_id) {
            throw new AppError(403, "You cannot update this event");
        }

        const fields = Object.keys(payLoad) as (keyof IUpdateEvent)[];

        const values = Object.values(payLoad);

        if (payLoad.total_seats !== undefined) {
            const soldResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                FROM bookings
                WHERE event_id = $1 AND status = 'confirmed'`,
                [id]
            );

            const sold = Number(soldResult.rows[0].sold);

            const available_seats = payLoad.total_seats - sold;

            if (available_seats < 0) {
                throw new AppError(
                    400,
                    "Total seats cannot be less than tickets already sold"
                );
            }

            fields.push("available_seats" as keyof IUpdateEvent);
            values.push(available_seats);
        }

        const setValues = fields.map(
            (field, index) => `${field} = $${index + 1}`
        );

        setValues.push(`updated_at = NOW()`);

        const result = await client.query(
            `UPDATE events
            SET ${setValues.join(", ")}
            WHERE id = $${values.length + 1}
            RETURNING *`,
            [...values, id]
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// Delete Event
const deleteEventFromDB = async (id: number, organizer_id: number) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (event.organizer_id !== organizer_id) {
            throw new AppError(403, "You cannot delete this event");
        }

        const bookingResult = await client.query(
            `SELECT EXISTS (
                SELECT 1 FROM bookings
                WHERE event_id = $1 AND status = 'confirmed'
            ) AS has_confirmed_bookings`,
            [id]
        );

        if (bookingResult.rows[0].has_confirmed_bookings) {
            throw new AppError(
                400,
                "Cannot delete event with confirmed bookings"
            );
        }

        await client.query(
            `DELETE FROM events WHERE id = $1`,
            [id]
        );

        await client.query("COMMIT");

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};




export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB,
};