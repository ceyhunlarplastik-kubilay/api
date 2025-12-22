import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MaterialService } from './material.service';
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { CreateMaterialSchema } from "./dto/create-material.dto";
import { UpdateMaterialSchema } from "./dto/update-material.dto";
import type { CreateMaterialDto } from './dto/create-material.dto';
import type { UpdateMaterialDto } from './dto/update-material.dto';

import { Types } from "mongoose";
import { MaterialExistsPipe } from "./pipes/material-exists.pipe";

@Controller('material')
export class MaterialController {
  constructor(private readonly materialService: MaterialService) { }

  @Post()
  async create(@Body(new ZodValidationPipe(CreateMaterialSchema)) createMaterialDto: CreateMaterialDto) {
    const material = await this.materialService.create(createMaterialDto);
    return {
      message: "Material created successfully",
      data: material
    }
  }

  @Get()
  async findAll() {
    const materials = await this.materialService.findAll();
    return {
      message: materials.length > 0 ? "Materials found successfully" : "No materials found",
      data: materials
    }
  }

  @Get(':id')
  async findOne(@Param('id', MaterialExistsPipe) id: Types.ObjectId) {
    const material = await this.materialService.findOne(id);
    return {
      message: "Material found successfully",
      data: material
    }
  }

  @Patch(':id')
  async update(@Param('id', MaterialExistsPipe) id: Types.ObjectId, @Body(new ZodValidationPipe(UpdateMaterialSchema)) updateMaterialDto: UpdateMaterialDto) {
    const updatedMaterial = await this.materialService.update(id, updateMaterialDto);
    return {
      message: "Material updated successfully",
      data: updatedMaterial
    }
  }

  @Delete(':id')
  async remove(@Param('id', MaterialExistsPipe) id: Types.ObjectId) {
    const deletedMaterial = await this.materialService.remove(id);
    return {
      message: "Material deleted successfully",
      data: deletedMaterial
    }
  }
}
