import { Injectable, HttpException, Param } from '@nestjs/common';
import { slugify } from 'src/common/utils/slugify';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Category, CategoryDocument } from "./category.schema";

@Injectable()
export class CategoryService {
  constructor(@InjectModel(Category.name) private categoryModel: Model<CategoryDocument>) { }

  async create(createCategoryDto: CreateCategoryDto) {
    const baseSlug = slugify(createCategoryDto.name);
    const slug = `${createCategoryDto.code}-${baseSlug}`;
    return this.categoryModel.create({ ...createCategoryDto, slug });
  }

  async findAll({ limit, page }: { limit?: number; page?: number }) {
    const parsedLimit = limit ? Number(limit) : 50;
    const parsedPage = page ? Number(page) : 1;
    const skip = (parsedPage - 1) * parsedLimit;
    return await this.categoryModel.find().sort({ code: 1 }).skip(skip).limit(parsedLimit);
  }

  async findOneBySlug(@Param('slug') slug: string) {
    return await this.categoryModel.findOne({ slug });
  }

  async findOne(id: Types.ObjectId) {
    return await this.categoryModel.findById(id);
  }

  async update(id: Types.ObjectId, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.categoryModel.findById(id);

    if (!category) {
      throw new HttpException("Category not found", 404);
    }

    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      category.name = updateCategoryDto.name;
      category.slug = `${category.code}-${slugify(updateCategoryDto.name)}`;
    }

    if (updateCategoryDto.description !== undefined) {
      category.description = updateCategoryDto.description;
    }

    await category.save();
    return category;
  }


  async remove(id: Types.ObjectId) {
    return await this.categoryModel.findByIdAndDelete(id);
  }
}
