import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { Category, CategorySchema } from '../category/category.schema';
// import { AddProductAssetsMigration } from './001-add-product-assets.migration';
// import { AddProductSlugMigration } from "./002-add-product-slug.migration";
import { AddCategorySlugMigration } from "./003-add-category-slug.migration";

@Module({
    providers: [AddCategorySlugMigration],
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
        MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }])
    ],
})
export class MigrationsModule { }
