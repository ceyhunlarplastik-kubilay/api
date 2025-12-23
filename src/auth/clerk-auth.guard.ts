import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { verifyToken } from "@clerk/backend";
import { Request } from "express";
import { IS_PUBLIC_KEY } from "./decorators/public.decorator";
import { Role } from "./types/roles.type";

@Injectable()
export class ClerkAuthGuard implements CanActivate {
    constructor(private reflector: Reflector) { }
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            IS_PUBLIC_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (isPublic) {
            return true;
        }

        const req = context.switchToHttp().getRequest<Request>();
        const authHeader = req.headers.authorization;

        console.log("Auth header:", authHeader);

        if (!authHeader?.startsWith("Bearer ")) {
            throw new UnauthorizedException("Missing Authorization header");
        }

        const token = authHeader.replace("Bearer ", "");

        try {
            const payload = await verifyToken(token, {
                secretKey: process.env.CLERK_SECRET_KEY!,
            });

            req.user = {
                userId: payload.sub,
                // role: (payload as any).metadata?.role,
                role: (payload.metadata as { role?: Role })?.role,
            };

            console.log("User role:", (payload.metadata as { role?: Role })?.role);

            return true;
        } catch (err) {
            throw new UnauthorizedException("Invalid or expired token", err);
        }
    }
}
