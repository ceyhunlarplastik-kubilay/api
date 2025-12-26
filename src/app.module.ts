import { Module } from '@nestjs/common';
import { APP_GUARD } from "@nestjs/core";
import { ClerkAuthGuard } from "./auth/clerk-auth.guard";
import { RolesGuard } from "./auth/roles.guard";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { ProductsModule } from './products/products.module';
import { CategoryModule } from './category/category.module';
import { SupplierModule } from './supplier/supplier.module';
import { ProductVersionModule } from './product-version/product-version.module';
import { ColorModule } from './color/color.module';
import { MaterialModule } from './material/material.module';
import { SupplierMappingModule } from './supplier-mapping/supplier-mapping.module';
import * as Joi from 'joi';
import { ClerkModule } from './clerk/clerk.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || "local"}`,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('local', 'development', 'production').default('local'),
        MONGO_URI: Joi.string().required(),
        CLERK_SECRET_KEY: Joi.string().required(),
        /* AWS_REGION: Joi.string().required(),
        AWS_ACCESS_KEY_ID: Joi.string().required(),
        AWS_SECRET_ACCESS_KEY: Joi.string().required(),
        AWS_S3_BUCKET_NAME: Joi.string().required(), */
      }),
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    ProductsModule,
    CategoryModule,
    SupplierModule,
    ProductVersionModule,
    ColorModule,
    MaterialModule,
    SupplierMappingModule,
    ClerkModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    HttpExceptionFilter,
    {
      provide: APP_GUARD,
      useClass: ClerkAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    }
  ],
})
export class AppModule { }
