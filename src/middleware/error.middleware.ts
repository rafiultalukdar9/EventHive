import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/appError";

export const globalErrorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {

    let statusCode = 500;
    let message = "Internal Server Error";

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
};
