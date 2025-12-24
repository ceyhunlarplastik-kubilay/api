import { Injectable, Inject } from '@nestjs/common';
import { User, createClerkClient } from "@clerk/backend";
import { CLERK_CLIENT } from "./clerk/clerk.constants";

@Injectable()
export class AppService {
  constructor(@Inject(CLERK_CLIENT) private readonly clerk: ReturnType<typeof createClerkClient>) { }

  getHello(): string {
    return 'Hello World!';
  }

  async listUsers(): Promise<User[]> {
    const users = await this.clerk.users.getUserList({
      limit: 10,
    });
    return users.data;
  }
}
