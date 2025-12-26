import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { Product, ProductSchema } from '../products/product.schema';
import { AddProductAssetsMigration } from './001-add-product-assets.migration';

@Module({
    providers: [AddProductAssetsMigration],
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: `.env.${process.env.NODE_ENV || "local"}`,
        }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                uri: configService.get<string>('MONGO_URI'),
            }),
            inject: [ConfigService],
        }),
        MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }])
    ],
})
export class MigrationsModule { }
