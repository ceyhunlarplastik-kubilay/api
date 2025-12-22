import { Injectable, HttpException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Category, CategoryDocument } from "./category.schema";

@Injectable()
export class CategoryService {
  constructor(@InjectModel(Category.name) private categoryModel: Model<CategoryDocument>) { }

  async create(createCategoryDto: CreateCategoryDto) {
    return this.categoryModel.create(createCategoryDto);
  }

  async findAll() {
    return await this.categoryModel.find().sort({ code: 1 });
  }

  async findOne(id: Types.ObjectId) {
    return await this.categoryModel.findById(id);
  }

  async update(id: Types.ObjectId, updateCategoryDto: UpdateCategoryDto) {
    return await this.categoryModel.findByIdAndUpdate(id, updateCategoryDto,
      {
        new: true,
        runValidators: true,
      });
  }

  async remove(id: Types.ObjectId) {
    return await this.categoryModel.findByIdAndDelete(id);
  }
}
