import type { Request, Response, NextFunction } from "express";
import AppError from "../../utils/appError";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async ( req: Request, res: Response, next: NextFunction ) => {
    
    try {
        const {
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
        } = req.body;

        // Required Fields Validation
        if (
            !title ||
            !description ||
            !category ||
            !date ||
            !location ||
            total_seats === undefined ||
            price === undefined
        ) {
            throw new AppError(400, "All fields are required");
        }

        // Total Seats Validation
        if (
            typeof total_seats !== "number" ||
            !Number.isInteger(total_seats) ||
            total_seats <= 0
        ) {
            throw new AppError(400, "Total seats must be a positive integer");
        }

        // Price Validation
        if (
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            throw new AppError(400, "Price must be a valid non-negative number");
        }

        // Date Validation
        if (
            typeof date !== "string" ||
            isNaN(Date.parse(date))
        ) {
            throw new AppError(400, "Invalid event date");
        }

        const result = await eventService.createEventIntoDB({
            ...req.body,
            organizer_id: req.user!.id,
        });

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};


// Get All Events
const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { search } = req.query;

        if (search !== undefined && typeof search !== "string") {
            throw new AppError(400, "Invalid search parameter");
        }

        const result = await eventService.getAllEventsFromDB(
            search?.trim()
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};


// Get Single Event
const getSingleEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        const result = await eventService.getSingleEventFromDB(id);

        if (!result) {
            throw new AppError(404, "Event not found");
        }

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};


// Update Event
const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);
        const payLoad = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        if (
            !payLoad ||
            typeof payLoad !== "object" ||
            Array.isArray(payLoad) ||
            Object.keys(payLoad).length === 0
        ) {
            throw new AppError(400, "At least one field is required");
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "date",
            "location",
            "total_seats",
            "price",
        ];

        const fields = Object.keys(payLoad);

        if (fields.some((field) => !allowedFields.includes(field))) {
            throw new AppError(400, "Invalid update field");
        }

        const stringFields = [
            "title",
            "description",
            "category",
            "location",
        ];

        for (const field of stringFields) {
            if (
                payLoad[field] !== undefined &&
                (typeof payLoad[field] !== "string" ||
                    !payLoad[field].trim())
            ) {
                throw new AppError(400, `${field} must be a valid string`);
            }
        }

        if (payLoad.date !== undefined) {
            if (
                typeof payLoad.date !== "string" ||
                isNaN(Date.parse(payLoad.date))
            ) {
                throw new AppError(400, "Invalid event date");
            }
        }

        if (payLoad.total_seats !== undefined) {
            if (
                typeof payLoad.total_seats !== "number" ||
                !Number.isInteger(payLoad.total_seats) ||
                payLoad.total_seats <= 0
            ) {
                throw new AppError(400, "Total seats must be a positive integer");
            }
        }

        if (payLoad.price !== undefined) {
            if (
                typeof payLoad.price !== "number" ||
                !Number.isFinite(payLoad.price) ||
                payLoad.price < 0
            ) {
                throw new AppError(400, "Price must be a valid non-negative number");
            }
        }

        const result = await eventService.updateEventIntoDB(
            id,
            req.user!.id,
            payLoad
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};


// Delete Event
const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        await eventService.deleteEventFromDB(
            id,
            req.user!.id
        );

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null,
        });

    } catch (error) {
        next(error);
    }
};



export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};