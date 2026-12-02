import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import AppError from "../utils/appError";

export const authMiddleware = ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new AppError(401, "Unauthorized");
        }

        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : authHeader.trim();

        if (!token) {
            throw new AppError(401, "Unauthorized");
        }

        const decoded = jwt.verify(
            token,
            config.jwt_secret
        );

        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "number" ||
            !["attendee", "organizer"].includes(decoded.role as string)
        ) {
            throw new AppError(401, "Invalid token");
        }

        req.user = decoded;

        next();

    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }

        next(new AppError(401, "Invalid or expired token"));
    }
};

export const authorizeRole = ( role: "attendee" | "organizer" ) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (req.user?.role !== role) {
            return next(new AppError(403, "Forbidden"));
        }

        next();
    };
};
