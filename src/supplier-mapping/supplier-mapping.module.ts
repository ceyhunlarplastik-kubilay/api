import { Module } from '@nestjs/common';
import { SupplierMappingService } from './supplier-mapping.service';
import { SupplierMappingController } from './supplier-mapping.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { SupplierMapping, SupplierMappingSchema } from './supplier-mapping.schema';
import { SupplierModule } from '../supplier/supplier.module';


@Module({
  controllers: [SupplierMappingController],
  providers: [SupplierMappingService],
  imports: [
    MongooseModule.forFeature([{ name: SupplierMapping.name, schema: SupplierMappingSchema }]),
    SupplierModule,
  ],
  exports: [
    SupplierMappingService,
    MongooseModule.forFeature([{ name: SupplierMapping.name, schema: SupplierMappingSchema }])
  ]
})
export class SupplierMappingModule { }
