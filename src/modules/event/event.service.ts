import { pool } from "../../config/db";
import type { ICreateEvent } from "./event.interface";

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



export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
};