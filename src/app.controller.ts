import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from "./auth/decorators/public.decorator";
// import { Roles } from "./auth/decorators/roles.decorator";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Public()
  // @Roles("admin")
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
