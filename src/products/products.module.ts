import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './product.schema';

import { Supplier, SupplierSchema } from "../supplier/supplier.schema";
import { SupplierMapping, SupplierMappingSchema } from "../supplier-mapping/supplier-mapping.schema";


import { CategoryModule } from '../category/category.module';
import { SupplierMappingModule } from '../supplier-mapping/supplier-mapping.module';
import { ProductVersionModule } from '../product-version/product-version.module';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Supplier.name, schema: SupplierSchema },
      { name: SupplierMapping.name, schema: SupplierMappingSchema },
    ]),
    CategoryModule,
    SupplierMappingModule,
    ProductVersionModule,
  ],
})
export class ProductsModule { }
