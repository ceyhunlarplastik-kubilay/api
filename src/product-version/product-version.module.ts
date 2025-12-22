import { Module } from '@nestjs/common';
import { ProductVersionService } from './product-version.service';
import { ProductVersionController } from './product-version.controller';

import { MongooseModule } from '@nestjs/mongoose';
import { ProductVersion, ProductVersionSchema } from './product-version.schema';

@Module({
  controllers: [ProductVersionController],
  providers: [ProductVersionService],
  imports: [
    MongooseModule.forFeature([{ name: ProductVersion.name, schema: ProductVersionSchema }])
  ],
  exports: [
    ProductVersionService,
    MongooseModule.forFeature([{ name: ProductVersion.name, schema: ProductVersionSchema }])
  ]
})
export class ProductVersionModule { }
