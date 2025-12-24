import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from "./auth/decorators/public.decorator";
import { Roles } from "./auth/decorators/roles.decorator";
import { User } from "@clerk/backend";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Public()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Roles("admin")
  @Get("/list-users")
  listUsers(): Promise<User[]> {
    return this.appService.listUsers();
  }
}
