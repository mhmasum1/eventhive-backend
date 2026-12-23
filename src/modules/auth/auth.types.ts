export type UserRole = "attendee" | "organizer";

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface JwtPayload {
    userId: number;
    role: UserRole;
}