import type { AuthUser } from "../auth/types/auth-user.interface";

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}
