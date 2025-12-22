import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SupplierMappingService } from './supplier-mapping.service';
import { CreateSupplierMappingSchema, type CreateSupplierMappingDto } from './dto/create-supplier-mapping.dto';
import { type UpdateSupplierMappingDto } from './dto/update-supplier-mapping.dto';
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@Controller('supplier-mapping')
export class SupplierMappingController {
  constructor(private readonly supplierMappingService: SupplierMappingService) { }

  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateSupplierMappingSchema)) createSupplierMappingDto: CreateSupplierMappingDto) {
    return this.supplierMappingService.create(createSupplierMappingDto);
  }

  @Get("/products/:key")
  async findByProductKey(@Param("key") key: string) {
    return await this.supplierMappingService.findByProductKey(key);
  }

  @Get()
  findAll() {
    return this.supplierMappingService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.supplierMappingService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSupplierMappingDto: UpdateSupplierMappingDto) {
    return this.supplierMappingService.update(+id, updateSupplierMappingDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.supplierMappingService.remove(+id);
  }
}
