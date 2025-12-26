import { NestFactory } from '@nestjs/core';
import { AddProductAssetsMigration } from './001-add-product-assets.migration';
import { MigrationsModule } from './migrations.module';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(MigrationsModule);

    const migration = app.get(AddProductAssetsMigration);
    await migration.up();

    await app.close();
}

bootstrap().catch((error) => {
    console.error(error);
    process.exit(1);
});
