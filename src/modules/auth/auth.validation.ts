import type {
    RegisterPayload,
    LoginPayload,
} from "./auth.types.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegister = (
    data: RegisterPayload
): string | null => {
    if (!data || typeof data.name !== "string" || !data.name.trim()) {
        return "Name is required";
    }

    if (data.name.trim().length > 255) {
        return "Name is too long";
    }

    if (
        typeof data.email !== "string" ||
        data.email.length > 255 ||
        !emailPattern.test(data.email.trim())
    ) {
        return "Valid email is required";
    }

    if (
        typeof data.password !== "string" ||
        data.password.length < 8
    ) {
        return "Password must be at least 8 characters";
    }

    if (Buffer.byteLength(data.password, "utf8") > 72) {
        return "Password is too long";
    }

    if (!["attendee", "organizer"].includes(data.role)) {
        return "Role must be attendee or organizer";
    }

    return null;
};

export const validateLogin = (
    data: LoginPayload
): string | null => {
    if (
        !data ||
        typeof data.email !== "string" ||
        !emailPattern.test(data.email.trim())
    ) {
        return "Valid email is required";
    }

    if (
        typeof data.password !== "string" ||
        !data.password
    ) {
        return "Password is required";
    }

    return null;
};