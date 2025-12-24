import { Inject, Injectable } from "@nestjs/common";
import { CLERK_CLIENT } from "./clerk.constants";
import type { ClerkClient, User } from "@clerk/backend";

@Injectable()
export class ClerkService {
    constructor(@Inject(CLERK_CLIENT) private readonly clerk: ClerkClient) { }

    async listUsers(limit = 10): Promise<User[]> {
        const users = await this.clerk.users.getUserList({ limit });
        return users.data;
    }

    async getUserById(userId: string) {
        return this.clerk.users.getUser(userId);
    }
}
