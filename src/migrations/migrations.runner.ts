import { NestFactory } from '@nestjs/core';
// import { AddProductAssetsMigration } from './001-add-product-assets.migration';
// import { AddProductSlugMigration } from "./002-add-product-slug.migration";
import { AddCategorySlugMigration } from "./003-add-category-slug.migration";
import { MigrationsModule } from './migrations.module';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(MigrationsModule);

    const migration = app.get(AddCategorySlugMigration);
    await migration.up();

    await app.close();
}

bootstrap().catch((error) => {
    console.error(error);
    process.exit(1);
});
