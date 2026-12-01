import type { Request, Response, NextFunction } from "express";
import AppError from "../../utils/appError";
import { registerUser } from "./auth.service";

export const registerUserController = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            throw new AppError(400, "Name, email and password are required");
        }

        if (role && !["attendee", "organizer"].includes(role)) {
            throw new AppError(400, "Invalid user role");
        }

        const result = await registerUser(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};