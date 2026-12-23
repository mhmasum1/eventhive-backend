import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db.js";
import { env } from "../../config/env.js";

import type {
    RegisterPayload,
    LoginPayload,
    AuthUser,
    JwtPayload,
} from "./auth.types.js";

interface UserWithPassword extends AuthUser {
    password: string;
}

const generateToken = (user: AuthUser): string => {
    const payload: JwtPayload = {
        userId: user.id,
        role: user.role,
    };

    return jwt.sign(payload, env.JWT_SECRET, {
        algorithm: "HS256",
        expiresIn: "7d",
    });
};

const register = async (
    payload: RegisterPayload
): Promise<AuthUser | null> => {
    const { name, email, password, role } = payload;

    const normalizedEmail = email.trim().toLowerCase();

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query<AuthUser>(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO NOTHING
         RETURNING id, name, email, role`,
        [name.trim(), normalizedEmail, hashedPassword, role]
    );

    return result.rows[0] ?? null;
};

const login = async (payload: LoginPayload) => {
    const { email, password } = payload;

    const result = await pool.query<UserWithPassword>(
        `SELECT id, name, email, password, role
         FROM users
         WHERE email = $1`,
        [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user) {
        return null;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return null;
    }

    const authUser: AuthUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };

    return {
        user: authUser,
        token: generateToken(authUser),
    };
};

export const authService = {
    register,
    login,
};