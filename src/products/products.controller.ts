import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CreateProductSchema, type CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductSchema, type UpdateProductDto } from "./dto/update-product.dto";
import { AddVariantSchema, type AddVariantDto } from "./dto/add-variant.dto";
import { UpdateVariantSchema, type UpdateVariantDto } from "./dto/update-variant-dto";
import { ProductsService } from './products.service';
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { Public } from "../auth/decorators/public.decorator";

@Public()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  @Post()
  async create(@Body(new ZodValidationPipe(CreateProductSchema)) createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Patch(":id/variants")
  addVariant(
    @Param("id") productId: string,
    @Body(new ZodValidationPipe(AddVariantSchema)) addVariantDto: AddVariantDto,
  ) {
    return this.productsService.addVariant(productId, addVariantDto);
  }

  @Get()
  findAll(
    @Query("page") page = "1",
    @Query("limit") limit = "20",
    @Query("categoryId") categoryId?: string,
    @Query("seriesNumber") seriesNumber?: string,
    @Query("supplierCode") supplierCode?: string,
    @Query("versionCode") versionCode?: string,
    @Query("search") search?: string,
  ) {
    return this.productsService.findAll({
      page: Number(page),
      limit: Number(limit),
      categoryId,
      seriesNumber,
      supplierCode,
      versionCode,
      search,
    });
  }



  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body(new ZodValidationPipe(UpdateProductSchema)) updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Get("by-key/:productKey")
  findByProductKey(
    @Param("productKey") productKey: string,
    @Query("supplier") supplier?: string,
    @Query("version") version?: string,
  ) {
    return this.productsService.findByProductKey(productKey, { supplier, version });
  }

  @Get("by-raw-code/:rawCode")
  findByRawCode(@Param("rawCode") rawCode: string) {
    return this.productsService.findByRawCode(rawCode);
  }

  @Delete(":id/variants/:rawCode")
  removeVariant(
    @Param("id") productId: string,
    @Param("rawCode") rawCode: string,
  ) {
    return this.productsService.removeVariant(productId, rawCode);
  }

  @Patch(":id/variants/:rawCode")
  updateVariant(
    @Param("id") productId: string,
    @Param("rawCode") rawCode: string,
    @Body(new ZodValidationPipe(UpdateVariantSchema)) updateProductVariantDto: UpdateVariantDto,
  ) {
    return this.productsService.updateVariant(productId, rawCode, updateProductVariantDto);
  }




  // 2) Category seçilince series optionları
  @Get("filters/series")
  getSeriesOptions(@Query("categoryId") categoryId: string) {
    return this.productsService.getSeriesOptions(categoryId);
  }

  // 3) productKey seçilince supplier optionları (mapping)
  @Get("filters/suppliers")
  getSupplierOptions(@Query("productKey") productKey: string) {
    return this.productsService.getSupplierOptions(productKey);
  }

  // 4) productKey + supplierCode seçilince version optionları
  @Get("filters/versions")
  getVersionOptions(
    @Query("productKey") productKey: string,
    @Query("supplierCode") supplierCode: string,
  ) {
    return this.productsService.getVersionOptions(productKey, supplierCode);
  }

  // 5) productKey altında variant listesi (paginate + populate)

  @Get("by-key/:productKey/variants")
  listVariants(
    @Param("productKey") productKey: string,
    @Query("supplierCode") supplierCode?: string,
    @Query("versionCode") versionCode?: string,
    @Query("page") page = "1",
    @Query("limit") limit = "50",
  ) {
    return this.productsService.listVariants(productKey, {
      supplierCode,
      versionCode,
      page: Number(page),
      limit: Number(limit),
    });
  }

}
