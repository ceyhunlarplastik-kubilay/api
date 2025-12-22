import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";

import { Supplier, SupplierDocument } from "./supplier.schema";
import { CreateSupplierDto } from "./dto/create-supplier.dto";
import { UpdateSupplierDto } from "./dto/update-supplier.dto";

@Injectable()
export class SupplierService {
  constructor(
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
  ) { }

  async create(dto: CreateSupplierDto) {
    return this.supplierModel.create(dto);
  }

  async findAll(search?: string) {
    return this.supplierModel.find(
      search ? { name: { $regex: search, $options: "i" } } : {},
    );
  }

  async findOne(supplierId: string) {
    if (!Types.ObjectId.isValid(supplierId)) {
      throw new NotFoundException("Supplier not found");
    }

    const supplier = await this.supplierModel.findById(supplierId);
    if (!supplier) throw new NotFoundException("Supplier not found");

    return supplier;
  }

  async update(supplierId: string, dto: UpdateSupplierDto) {
    const supplier = await this.supplierModel.findByIdAndUpdate(
      supplierId,
      dto,
      { new: true, runValidators: true },
    );

    if (!supplier) throw new NotFoundException("Supplier not found");
    return supplier;
  }

  async remove(supplierId: string) {
    const supplier = await this.supplierModel.findByIdAndDelete(supplierId);
    if (!supplier) throw new NotFoundException("Supplier not found");
    return supplier;
  }
}
