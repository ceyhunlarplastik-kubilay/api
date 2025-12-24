import { Module } from "@nestjs/common";
import { createClerkClient } from "@clerk/backend";
import { CLERK_CLIENT } from "./clerk.constants";

@Module({
    providers: [
        {
            provide: CLERK_CLIENT,
            useFactory: () => {
                return createClerkClient({
                    secretKey: process.env.CLERK_SECRET_KEY!,
                });
            },
        },
    ],
    exports: [CLERK_CLIENT],
})
export class ClerkModule { }
