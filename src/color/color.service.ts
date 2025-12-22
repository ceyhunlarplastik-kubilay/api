import { Injectable } from '@nestjs/common';
import { CreateColorDto } from './dto/create-color.dto';
import { UpdateColorDto } from './dto/update-color.dto';

import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Color, ColorDocument } from "./color.schema";

@Injectable()
export class ColorService {
  constructor(
    @InjectModel(Color.name) private readonly colorModel: Model<ColorDocument>
  ) { }

  async create(createColorDto: CreateColorDto) {
    return await this.colorModel.create(createColorDto);
  }

  async findAll() {
    return await this.colorModel.find().sort({ code: 1 });
  }

  async findOne(id: Types.ObjectId) {
    return await this.colorModel.findById(id);
  }

  async update(id: Types.ObjectId, updateColorDto: UpdateColorDto) {
    return await this.colorModel.findByIdAndUpdate(id, updateColorDto, {
      new: true,
      runValidators: true
    })
  }

  async remove(id: Types.ObjectId) {
    return await this.colorModel.findByIdAndDelete(id);
  }
}
