import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateSupplierMappingDto, CreateSupplierMappingSchema } from './dto/create-supplier-mapping.dto';
import { UpdateSupplierMappingDto } from './dto/update-supplier-mapping.dto';
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";

import { SupplierMapping, SupplierMappingDocument } from "./supplier-mapping.schema";
import { Supplier, SupplierDocument } from "../supplier/supplier.schema";

@Injectable()
export class SupplierMappingService {
  constructor(
    @InjectModel(SupplierMapping.name)
    private readonly supplierMappingModel: Model<SupplierMappingDocument>,
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
  ) { }

  async create(createSupplierMappingDto: CreateSupplierMappingDto) {
    const supplier = await this.supplierModel.findById(createSupplierMappingDto.supplierId);
    if (!supplier) {
      throw new NotFoundException("Supplier not found");
    }

    const supplierMapping = await this.supplierMappingModel.create({
      productKey: createSupplierMappingDto.productKey,
      code: createSupplierMappingDto.code,
      supplierId: supplier._id,
    });

    return supplierMapping;
  }

  async findByProductKey(productKey: string) {
    return this.supplierMappingModel
      .find({ productKey })
      .populate("supplierId", "name")
      .sort({ code: 1 });
  }

  findAll() {
    return `This action returns all supplierMapping`;
  }

  findOne(id: number) {
    return `This action returns a #${id} supplierMapping`;
  }

  update(id: number, updateSupplierMappingDto: UpdateSupplierMappingDto) {
    return `This action updates a #${id} supplierMapping`;
  }

  remove(id: number) {
    return `This action removes a #${id} supplierMapping`;
  }
}
