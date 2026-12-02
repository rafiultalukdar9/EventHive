
import type { Request, Response, NextFunction } from "express";
import AppError from "../../utils/appError";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

const registerUser = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            throw new AppError(400, "Name, email and password are required");
        }

        if (
            role !== undefined &&
            !["attendee", "organizer"].includes(role)
        ) {
            throw new AppError(400, "Invalid user role");
        }

        const result = await authService.registerUserIntoDB(req.body);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result,
        });
        
    } catch (error) {
        next(error);
    }
};


// Login User
const loginUser = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            throw new AppError(400, "Email and password are required");
        }

        const result = await authService.loginUserIntoDB(req.body);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};


export const authController = {
    registerUser,
    loginUser,
};