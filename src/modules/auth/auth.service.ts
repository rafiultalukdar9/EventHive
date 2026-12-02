import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { ILoginUser, IRegisterUser } from "./auth.interface";
import config from "../../config/env";
import jwt from "jsonwebtoken";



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


// Login User
const loginUserIntoDB = async (payLoad: ILoginUser) => {

    const { email, password } = payLoad;

    const user = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    // Check if the user exists
    if (user.rowCount === 0) {
        throw new AppError(401, "Invalid email or password");
    }

    // Check if the password matches
    const matchPassword = await bcrypt.compare(
        password,
        user.rows[0].password
    );

    if (!matchPassword) {
        throw new AppError(401, "Invalid email or password");
    }

    // Generate JWT Token
    const jwtPayload = {
        id: user.rows[0].id,
        role: user.rows[0].role,
    };

    const token = jwt.sign(
        jwtPayload,
        config.jwt_secret,
        {
            expiresIn: "1d",
        }
    );

    // Exclude password
    const { password: _password, ...safeUser } = user.rows[0];

    return {
        token,
        user: {
            id: safeUser.id,
            name: safeUser.name,
            email: safeUser.email,
            role: safeUser.role,
        },
    };
};


export const authService = {
    registerUserIntoDB,
    loginUserIntoDB,
};