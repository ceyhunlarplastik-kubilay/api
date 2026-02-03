import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { CreateCategorySchema } from './dto/create-category.dto';
import { UpdateCategorySchema } from './dto/update-category.dto';
import type { CreateCategoryDto } from "./dto/create-category.dto";
import type { UpdateCategoryDto } from "./dto/update-category.dto";

import { Types } from "mongoose";
import { CategoryExistsPipe } from "./pipes/category-exists.pipe";
import { Public } from "../auth/decorators/public.decorator";

@Public()
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Post()
  async create(@Body(new ZodValidationPipe(CreateCategorySchema)) createCategoryDto: CreateCategoryDto) {
    const createdCategory = await this.categoryService.create(createCategoryDto);
    return {
      message: "Category created successfully",
      data: createdCategory
    }
  }

  @Get()
  async findAll(
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const parsedLimit = limit ? Number(limit) : undefined;
    const parsedPage = page ? Number(page) : 1;

    const categories = await this.categoryService.findAll({
      limit: parsedLimit,
      page: parsedPage,
    });
    return {
      message: "Categories found successfully",
      data: categories
    }
  }

  @Get('/id/:id')
  async findOne(@Param('id', CategoryExistsPipe) id: Types.ObjectId) {
    const category = await this.categoryService.findOne(id);
    return {
      message: "Category found successfully",
      data: category
    }
  }

  @Get(':slug')
  async findOneBySlug(@Param('slug') slug: string) {
    const category = await this.categoryService.findOneBySlug(slug);
    return {
      message: "Category found successfully",
      data: category
    }
  }

  @Patch(':id')
  async update(
    @Param('id', CategoryExistsPipe) id: Types.ObjectId,
    @Body(new ZodValidationPipe(UpdateCategorySchema))
    updateCategoryDto: UpdateCategoryDto
  ) {
    const updatedCategory = await this.categoryService.update(id, updateCategoryDto);
    return {
      message: "Category updated successfully",
      data: updatedCategory
    }
  }

  @Delete(':id')
  async remove(
    @Param('id', CategoryExistsPipe) id: Types.ObjectId
  ) {
    const deletedCategory = await this.categoryService.remove(id);
    return {
      message: "Category deleted successfully",
      data: deletedCategory
    }
  }
}
