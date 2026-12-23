import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { authService } from "./auth.service.js";

import {
    validateRegister,
    validateLogin,
} from "./auth.validation.js";

const register = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const validationError = validateRegister(req.body);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const user = await authService.register(req.body);

        if (!user) {
            res.status(409).json({
                success: false,
                message: "Email already exists",
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const login = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const validationError = validateLogin(req.body);

        if (validationError) {
            res.status(400).json({
                success: false,
                message: validationError,
            });
            return;
        }

        const result = await authService.login(req.body);

        if (!result) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const authController = {
    register,
    login,
};