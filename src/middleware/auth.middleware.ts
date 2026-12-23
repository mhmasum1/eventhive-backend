import jwt from "jsonwebtoken";

import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { env } from "../config/env.js";

import type {
    JwtPayload,
    UserRole,
} from "../modules/auth/auth.types.js";

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    const token = authHeader.slice(7).trim();

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET, {
            algorithms: ["HS256"],
        });

        if (
            typeof decoded === "string" ||
            !Number.isSafeInteger(decoded.userId) ||
            decoded.userId <= 0 ||
            !["attendee", "organizer"].includes(decoded.role)
        ) {
            res.status(401).json({
                success: false,
                message: "Invalid token payload",
            });
            return;
        }

        req.user = {
            userId: decoded.userId,
            role: decoded.role,
        };
    } catch {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
        return;
    }

    next();
};

export const authorize = (...roles: UserRole[]) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "Access forbidden",
            });
            return;
        }

        next();
    };
};