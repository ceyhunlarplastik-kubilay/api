import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ProductVersionService } from './product-version.service';
import { CreateProductVersionDto } from './dto/create-product-version.dto';
import { UpdateProductVersionDto } from './dto/update-product-version.dto';

@Controller('product-version')
export class ProductVersionController {
  constructor(private readonly productVersionService: ProductVersionService) {}

  @Post()
  create(@Body() createProductVersionDto: CreateProductVersionDto) {
    return this.productVersionService.create(createProductVersionDto);
  }

  @Get()
  findAll() {
    return this.productVersionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productVersionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductVersionDto: UpdateProductVersionDto) {
    return this.productVersionService.update(+id, updateProductVersionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productVersionService.remove(+id);
  }
}
