import type { Role } from "./roles.type";

export interface AuthUser {
    userId: string;
    role?: Role;
}
