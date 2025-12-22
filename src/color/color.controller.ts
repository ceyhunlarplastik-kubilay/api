import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ColorService } from './color.service';
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { CreateColorSchema } from './dto/create-color.dto';
import { UpdateColorSchema } from './dto/update-color.dto';
import type { CreateColorDto } from "./dto/create-color.dto";
import type { UpdateColorDto } from "./dto/update-color.dto";

import { Types } from "mongoose";
import { ColorExistsPipe } from "./pipes/color-exists.pipe";

@Controller('color')
export class ColorController {
  constructor(private readonly colorService: ColorService) { }

  @Post()
  async create(@Body(new ZodValidationPipe(CreateColorSchema)) createColorDto: CreateColorDto) {
    const color = await this.colorService.create(createColorDto);
    return {
      message: "Color created successfully",
      data: color
    }
  }

  @Get()
  async findAll() {
    const colors = await this.colorService.findAll();
    return {
      message: "Colors found successfully",
      data: colors
    }
  }

  @Get(':id')
  async findOne(
    @Param('id', ColorExistsPipe) id: Types.ObjectId
  ) {
    return this.colorService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ColorExistsPipe) id: Types.ObjectId,
    @Body(new ZodValidationPipe(UpdateColorSchema))
    updateColorDto: UpdateColorDto
  ) {
    return this.colorService.update(id, updateColorDto);
  }

  @Delete(':id')
  async remove(
    @Param('id', ColorExistsPipe) id: Types.ObjectId
  ) {
    const deletedColor = await this.colorService.remove(id);
    return {
      message: "Color deleted successfully",
      data: deletedColor
    }
  }
}
