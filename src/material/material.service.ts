import { Injectable } from '@nestjs/common';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';

import { InjectModel } from "@nestjs/mongoose";
import { Types, Model } from "mongoose";
import { Material, MaterialDocument } from "./material.schema";

@Injectable()
export class MaterialService {
  constructor(
    @InjectModel(Material.name) private readonly materialModel: Model<MaterialDocument>
  ) { }

  async create(createMaterialDto: CreateMaterialDto) {
    return this.materialModel.create(createMaterialDto);
  }

  async findAll() {
    return this.materialModel.find().sort({ code: 1 });
  }

  async findOne(id: Types.ObjectId) {
    return this.materialModel.findById(id);
  }

  async update(id: Types.ObjectId, updateMaterialDto: UpdateMaterialDto) {
    return this.materialModel.findByIdAndUpdate(id, updateMaterialDto, {
      new: true,
      runValidators: true,
    });
  }

  async remove(id: Types.ObjectId) {
    return this.materialModel.findByIdAndDelete(id);
  }
}
