import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from "@nestjs/common";
import { SupplierService } from "./supplier.service";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

import { CreateSupplierSchema } from "./dto/create-supplier.dto";
import { UpdateSupplierSchema } from "./dto/update-supplier.dto";
import type { CreateSupplierDto } from "./dto/create-supplier.dto";
import type { UpdateSupplierDto } from "./dto/update-supplier.dto";

@Controller("suppliers")
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) { }

  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateSupplierSchema)) dto: CreateSupplierDto,
  ) {
    return {
      message: "Supplier created successfully",
      data: await this.supplierService.create(dto),
    };
  }

  @Get()
  async findAll(@Query("search") search?: string) {
    return {
      message: "Suppliers found successfully",
      data: await this.supplierService.findAll(search),
    };
  }

  @Get(":id")
  async findOne(@Param("id") supplierId: string) {
    return {
      message: "Supplier found successfully",
      data: await this.supplierService.findOne(supplierId),
    };
  }

  @Patch(":id")
  async update(
    @Param("id") supplierId: string,
    @Body(new ZodValidationPipe(UpdateSupplierSchema)) dto: UpdateSupplierDto,
  ) {
    return {
      message: "Supplier updated successfully",
      data: await this.supplierService.update(supplierId, dto),
    };
  }

  @Delete(":id")
  async remove(@Param("id") supplierId: string) {
    return {
      message: "Supplier removed successfully",
      data: await this.supplierService.remove(supplierId),
    };
  }
}
