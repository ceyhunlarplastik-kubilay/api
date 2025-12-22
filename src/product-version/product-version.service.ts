import { Injectable } from '@nestjs/common';
import { CreateProductVersionDto } from './dto/create-product-version.dto';
import { UpdateProductVersionDto } from './dto/update-product-version.dto';

@Injectable()
export class ProductVersionService {
  create(createProductVersionDto: CreateProductVersionDto) {
    return 'This action adds a new productVersion';
  }

  findAll() {
    return `This action returns all productVersion`;
  }

  findOne(id: number) {
    return `This action returns a #${id} productVersion`;
  }

  update(id: number, updateProductVersionDto: UpdateProductVersionDto) {
    return `This action updates a #${id} productVersion`;
  }

  remove(id: number) {
    return `This action removes a #${id} productVersion`;
  }
}
