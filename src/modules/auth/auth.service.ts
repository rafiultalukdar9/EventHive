import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IRegisterUser } from "./auth.interface";


const registerUserIntoDB = async (payLoad: IRegisterUser) => {
    
    const { name, email, password, role = "attendee" } = payLoad;

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashedPassword, role]
        );

        return result.rows[0];

    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {
            throw new AppError(409, "Email already registered");
        }

        throw error;
    }
};

export const authService = {
    registerUserIntoDB,
};