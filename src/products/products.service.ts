import { BadRequestException, NotFoundException, ConflictException, Injectable } from '@nestjs/common';
import { slugify } from "../common/utils/slugify";
import type { CreateProductDto } from './dto/create-product.dto';
import type { UpdateProductDto } from './dto/update-product.dto';

import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument, MeasurementType, ProductAssetType } from "./product.schema";

import { Category, CategoryDocument } from "../category/category.schema";
import { SupplierMapping, SupplierMappingDocument } from "../supplier-mapping/supplier-mapping.schema";
// import { ProductVersion, ProductVersionDocument } from "../product-version/product-version.schema";

import type { AddVariantDto } from "./dto/add-variant.dto";
import type { UpdateVariantDto } from "./dto/update-variant-dto";
import { parseRawCode, ParsedRawCode } from "../common/domain/utils/parse-raw-code";

interface FindProductsQuery {
  page: number;
  limit: number;
  categoryId?: string;
  seriesNumber?: string;
  supplierCode?: string;
  versionCode?: string;
  search?: string;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(SupplierMapping.name) private supplierMappingModel: Model<SupplierMappingDocument>,
    // @InjectModel(ProductVersion.name) private productVersionModel: Model<ProductVersionDocument>,
  ) { }

  async create(dto: CreateProductDto) {
    // 1) Category resolve + category code check
    const category = await this.categoryModel.findById(dto.categoryId);
    if (!category) throw new NotFoundException("Category not found");

    // category schema'nda "code" alanın olduğunu varsayıyorum (10 gibi).
    // Eğer alan adı farklıysa burada değiştir.
    const categoryCode = (category as any).code;
    if (!categoryCode) {
      throw new BadRequestException("Category.code is required for productKey validation");
    }

    // 2) productKey doğrulaması (dto ile tutarlı mı?)
    const expectedProductKey = `${categoryCode}.${dto.seriesNumber}`;
    if (dto.productKey !== expectedProductKey) {
      throw new BadRequestException(`productKey must be ${expectedProductKey}`);
    }

    // 3) Product bulunur veya oluşturulur
    let product = await this.productModel.findOne({ productKey: dto.productKey });

    if (!product) {
      product = await this.productModel.create({
        productKey: dto.productKey,
        name: dto.name,
        slug: slugify(dto.name),
        description: dto.description,
        categoryId: category._id,
        seriesNumber: dto.seriesNumber,
        mainImage: dto.mainImage,
        variants: [],
      });
    }

    // 4) variants işle
    for (const variant of dto.variants) {
      let parsed: ParsedRawCode;
      try {
        parsed = parseRawCode(variant.rawCode);
      } catch (err) {
        throw new BadRequestException((err as Error).message);
      }

      // rawCode productKey tutarlılığı
      if (parsed.productKey !== dto.productKey) {
        throw new BadRequestException(
          `Variant rawCode ${variant.rawCode} does not match productKey ${dto.productKey}`,
        );
      }

      // versionCode tutarlılığı
      if (parsed.versionCode !== variant.versionCode) {
        throw new BadRequestException(
          `Variant versionCode must be ${parsed.versionCode} according to rawCode`,
        );
      }

      // measurement code tutarlılığı
      const dtoMeasurementCodes = variant.measurements.map((m) => m.code);
      for (const code of parsed.measurementCodes) {
        if (!dtoMeasurementCodes.includes(code)) {
          throw new BadRequestException(
            `Measurement code ${code} exists in rawCode but not in measurements`,
          );
        }
      }

      // supplier mapping resolve (productKey + supplierCode)
      const mapping = await this.supplierMappingModel.findOne({
        productKey: parsed.productKey,
        code: parsed.supplierCode,
      });

      if (!mapping) {
        throw new NotFoundException(
          `Supplier mapping not found for productKey ${parsed.productKey} and code ${parsed.supplierCode}`,
        );
      }

      // duplicate rawCode hızlı kontrol
      if (product.variants.some((v) => v.rawCode === variant.rawCode)) {
        throw new ConflictException(`Variant ${variant.rawCode} already exists`);
      }

      product.variants.push({
        rawCode: variant.rawCode,
        supplierCode: parsed.supplierCode,
        supplierId: mapping.supplierId,
        versionCode: variant.versionCode,
        materialId: new Types.ObjectId(variant.materialId),
        colorId: new Types.ObjectId(variant.colorId),
        measurements: variant.measurements.map((m) => ({
          code: m.code,
          type: m.type as MeasurementType,
          value: m.value,
          unit: m.unit,
          nominal: m.nominal,
          pitch: m.pitch,
        })),
        assets: variant.assets?.map(a => ({
          ...a,
          s3Key: a.key, // Map DTO key to Schema s3Key
          type: a.type as ProductAssetType,
          createdAt: new Date(),
        })) ?? [],
      });
    }

    await product.save();
    return product;
  }

  async addVariant(productId: string, dto: AddVariantDto) {
    const product = await this.productModel.findById(productId);
    if (!product) throw new NotFoundException("Product not found");

    let parsed: ParsedRawCode;
    try {
      parsed = parseRawCode(dto.rawCode);
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }

    // rawCode productKey → product.productKey
    if (parsed.productKey !== product.productKey) {
      throw new BadRequestException(
        `Variant rawCode ${dto.rawCode} does not match productKey ${product.productKey}`,
      );
    }

    if (parsed.versionCode !== dto.versionCode) {
      throw new BadRequestException(
        `versionCode must be ${parsed.versionCode} according to rawCode`,
      );
    }

    const dtoMeasurementCodes = dto.measurements.map((m) => m.code);
    for (const code of parsed.measurementCodes) {
      if (!dtoMeasurementCodes.includes(code)) {
        throw new BadRequestException(
          `Measurement code ${code} exists in rawCode but not in measurements`,
        );
      }
    }

    const mapping = await this.supplierMappingModel.findOne({
      productKey: parsed.productKey,
      code: parsed.supplierCode,
    });

    if (!mapping) {
      throw new NotFoundException(
        `Supplier mapping not found for productKey ${parsed.productKey} and code ${parsed.supplierCode}`,
      );
    }

    if (product.variants.some((v) => v.rawCode === dto.rawCode)) {
      throw new ConflictException(`Variant ${dto.rawCode} already exists`);
    }

    const result = await this.productModel.updateOne(
      {
        _id: productId,
        "variants.rawCode": { $ne: dto.rawCode },
      },
      {
        $push: {
          variants: {
            rawCode: dto.rawCode,
            supplierCode: parsed.supplierCode,
            supplierId: mapping.supplierId,
            versionCode: dto.versionCode,
            materialId: new Types.ObjectId(dto.materialId),
            colorId: new Types.ObjectId(dto.colorId),
            measurements: dto.measurements.map((m) => ({
              code: m.code,
              type: m.type as MeasurementType,
              value: m.value,
              unit: m.unit,
              nominal: m.nominal,
              pitch: m.pitch,
            })),
            assets: dto.assets?.map(a => ({
              ...a,
              s3Key: a.key, // Map DTO key to Schema s3Key
              type: a.type as ProductAssetType,
              createdAt: new Date(),
            })) ?? [],
          },
        },
      }
    );

    // 🔥 CRITICAL CHECK
    if (result.matchedCount === 0) {
      throw new NotFoundException("Product not found");
    }

    if (result.modifiedCount === 0) {
      throw new ConflictException(`Variant ${dto.rawCode} already exists`);
    }

    return { success: true };
  }

  async findAll(query: FindProductsQuery) {
    const {
      page,
      limit,
      categoryId,
      seriesNumber,
      supplierCode,
      versionCode,
      search,
    } = query;

    const skip = (page - 1) * limit;

    /**
     * 1️⃣ Product-level match
     */
    const productMatch: any = {};
    if (categoryId) productMatch.categoryId = new Types.ObjectId(categoryId);
    if (seriesNumber) productMatch.seriesNumber = seriesNumber;
    if (search) productMatch.name = { $regex: search, $options: "i" };

    /**
     * 2️⃣ Variant-level match
     */
    const variantMatch: any = {};
    if (supplierCode) variantMatch["variants.supplierCode"] = supplierCode;
    if (versionCode) variantMatch["variants.versionCode"] = versionCode;

    /**
     * 3️⃣ Aggregate pipeline
     */
    const pipeline: any[] = [
      { $match: productMatch },

      ...(Object.keys(variantMatch).length
        ? [{ $match: variantMatch }]
        : []),

      /**
       * 🔥 PRODUCTKEY = ÜRÜN
       */
      {
        $group: {
          _id: "$productKey",

          name: { $first: "$name" },
          description: { $first: "$description" },     // ✅ EKLE
          mainImage: { $first: "$mainImage" },  // ✅ EKLE
          categoryId: { $first: "$categoryId" },
          seriesNumber: { $first: "$seriesNumber" },

          supplierCodes: { $addToSet: "$variants.supplierCode" },
          variantCount: { $sum: { $size: "$variants" } },
        },
      },

      /**
       * Projection
       */
      {
        $project: {
          _id: 0,
          productKey: "$_id",
          name: 1,
          description: 1,     // ✅ EKLE
          mainImage: 1,  // ✅ EKLE
          categoryId: 1,
          seriesNumber: 1,
          supplierCount: { $size: "$supplierCodes" },
          variantCount: 1,
        },
      },

      /**
       * 10.2 ile 10.11 arasındaki string sort için
       */
      {
        $addFields: {
          productKeyParts: {
            $map: {
              input: { $split: ["$productKey", "."] },
              as: "part",
              in: { $toInt: "$$part" }
            }
          }
        }
      },

      /**
       * Pagination
       */
      // { $sort: { productKey: 1 } },
      { $sort: { productKeyParts: 1 } },
      { $skip: skip },
      { $limit: limit },
    ];

    /**
     * 4️⃣ Total count (pagination)
     */
    const countPipeline = [
      { $match: productMatch },
      ...(Object.keys(variantMatch).length
        ? [{ $match: variantMatch }]
        : []),
      { $group: { _id: "$productKey" } },
      { $count: "total" },
    ];

    const [items, countResult] = await Promise.all([
      this.productModel.aggregate(pipeline),
      this.productModel.aggregate(countPipeline),
    ]);

    const total = countResult[0]?.total ?? 0;

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }







  async findOne(id: string) {
    return this.productModel.findById(id);
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.productModel.findById(id);

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    // 👉 name değiştiyse slug da güncellensin
    if (
      updateProductDto.name &&
      updateProductDto.name !== product.name
    ) {
      product.slug = slugify(updateProductDto.name);
    }

    // Diğer alanları merge et
    Object.assign(product, updateProductDto);

    return await product.save();
  }

  async remove(id: string) {
    return this.productModel.deleteOne({ _id: id });
  }

  async findByProductKey(
    productKey: string,
    filters?: { supplier?: string; version?: string },
  ) {
    const product = await this.productModel
      .findOne({ productKey })
      .populate("variants.supplierId", "name")
      .populate("variants.materialId", "name")
      .populate("variants.colorId", "name code")
      .lean();

    if (!product) {
      throw new NotFoundException(`Product with key ${productKey} not found`);
    }

    let variants = product.variants;

    if (filters?.supplier) {
      variants = variants.filter(
        (v) => v.supplierCode === filters.supplier,
      );
    }

    if (filters?.version) {
      variants = variants.filter(
        (v) => v.versionCode === filters.version,
      );
    }

    const grouped = variants.reduce<Record<string, Record<string, any[]>>>(
      (acc, v) => {
        acc[v.supplierCode] ??= {};
        acc[v.supplierCode][v.versionCode] ??= [];
        acc[v.supplierCode][v.versionCode].push(v);
        return acc;
      },
      {},
    );

    return {
      productKey: product.productKey,
      name: product.name,
      variantsBySupplier: grouped,
    };
  }


  async findByRawCode(rawCode: string) {
    const result = await this.productModel.aggregate([
      { $match: { "variants.rawCode": rawCode } },

      { $unwind: "$variants" },

      { $match: { "variants.rawCode": rawCode } },

      // Supplier populate
      {
        $lookup: {
          from: "suppliers",
          localField: "variants.supplierId",
          foreignField: "_id",
          as: "supplier",
        },
      },
      { $unwind: "$supplier" },

      // Material populate
      {
        $lookup: {
          from: "materials",
          localField: "variants.materialId",
          foreignField: "_id",
          as: "material",
        },
      },
      { $unwind: "$material" },

      // Color populate
      {
        $lookup: {
          from: "colors",
          localField: "variants.colorId",
          foreignField: "_id",
          as: "color",
        },
      },
      { $unwind: "$color" },

      {
        $project: {
          _id: 0,
          productKey: "$productKey",
          productName: "$name",
          categoryId: "$categoryId",
          seriesNumber: "$seriesNumber",

          rawCode: "$variants.rawCode",
          supplierCode: "$variants.supplierCode",
          versionCode: "$variants.versionCode",
          measurements: "$variants.measurements",

          supplier: {
            _id: "$supplier._id",
            name: "$supplier.name",
          },
          material: {
            _id: "$material._id",
            name: "$material.name",
          },
          color: {
            _id: "$color._id",
            name: "$color.name",
            code: "$color.code",
          },
        },
      },
    ]);

    if (!result.length) {
      throw new NotFoundException(`Variant with rawCode ${rawCode} not found`);
    }

    return result[0];
  }


  async removeVariant(productId: string, rawCode: string) {
    // 1) Atomic pull (variant varsa siler)
    const res = await this.productModel.updateOne(
      { _id: productId },
      { $pull: { variants: { rawCode } } },
    );

    // 2) Product var mı?
    if (res.matchedCount === 0) {
      throw new NotFoundException("Product not found");
    }

    // 3) Variant silindi mi?
    // modifiedCount=0 ise: product bulundu ama rawCode eşleşmedi (silinecek variant yok)
    if (res.modifiedCount === 0) {
      throw new NotFoundException(`Variant ${rawCode} not found`);
    }

    return { success: true };
  }

  async updateVariant(productId: string, rawCode: string, updateVariantDto: UpdateVariantDto) {
    // İstersen rawCode’u parse edip productKey uyumu kontrolü ekleyebilirsin
    // (delete/addVariant’ta yaptığın gibi). Burada opsiyonel.

    const update: Record<string, any> = {};

    if (updateVariantDto.versionCode) {
      update["variants.$[v].versionCode"] = updateVariantDto.versionCode;
    }

    if (updateVariantDto.materialId) {
      update["variants.$[v].materialId"] = new Types.ObjectId(updateVariantDto.materialId);
    }

    if (updateVariantDto.colorId) {
      update["variants.$[v].colorId"] = new Types.ObjectId(updateVariantDto.colorId);
    }

    if (updateVariantDto.measurements) {
      update["variants.$[v].measurements"] = updateVariantDto.measurements.map((m) => ({
        code: m.code,
        type: m.type as MeasurementType, // TS bridge
        value: m.value,
        unit: m.unit,
        nominal: m.nominal,
        pitch: m.pitch,
      }));
    }

    if (updateVariantDto.assets) {
      update["variants.$[v].assets"] = updateVariantDto.assets.map(a => ({
        ...a,
        s3Key: a.key, // Map DTO key to Schema s3Key
        type: a.type as ProductAssetType,
        createdAt: new Date(),
      }));
    }

    if (Object.keys(update).length === 0) {
      throw new BadRequestException("No fields to update");
    }

    const res = await this.productModel.updateOne(
      { _id: productId },
      { $set: update },
      { arrayFilters: [{ "v.rawCode": rawCode }] },
    );

    if (res.matchedCount === 0) {
      throw new NotFoundException("Product not found");
    }

    if (res.modifiedCount === 0) {
      // Product var ama rawCode yok
      throw new NotFoundException(`Variant ${rawCode} not found`);
    }

    return { success: true };
  }




  /**
     * 2) GET /products/filters/series?categoryId=...
     * Category seçilince series seçenekleri.
     * Response: ["11","12","13"]
     */
  async getSeriesOptions(categoryId: string) {
    if (!Types.ObjectId.isValid(categoryId)) {
      throw new BadRequestException("Invalid categoryId");
    }

    const items = await this.productModel.aggregate([
      { $match: { categoryId: new Types.ObjectId(categoryId) } },
      { $group: { _id: "$seriesNumber" } },
      // numeric sort (string olsa bile)
      { $addFields: { sortN: { $toInt: "$_id" } } },
      { $sort: { sortN: 1 } },
      { $project: { _id: 0, seriesNumber: "$_id" } },
    ]);

    return items.map((x) => x.seriesNumber);
  }

  /**
   * 3) GET /products/filters/suppliers?productKey=...
   * productKey seçilince supplier seçenekleri SupplierMapping üzerinden gelir.
   * Response: [{ supplierCode, supplierId, name }]
   */
  async getSupplierOptions(productKey: string) {
    if (!productKey || !/^\d+\.\d+$/.test(productKey)) {
      throw new BadRequestException("Invalid productKey format (expected like 10.11)");
    }

    // mapping üzerinden supplier'ları getir + supplier populate
    const items = await this.supplierMappingModel.aggregate([
      { $match: { productKey } },
      {
        $lookup: {
          from: "suppliers",
          localField: "supplierId",
          foreignField: "_id",
          as: "supplier",
        },
      },
      { $unwind: "$supplier" },
      {
        $project: {
          _id: 0,
          supplierCode: "$code",
          supplierId: "$supplier._id",
          name: "$supplier.name",
          description: "$supplier.description",
        },
      },
      { $sort: { supplierCode: 1 } },
    ]);

    // UI için boş dönmek de ok; ama istersen NotFound atabiliriz
    return items;
  }

  /**
   * 4) GET /products/filters/versions?productKey=...&supplierCode=...
   * productKey + supplierCode seçilince versiyon seçeneklerini variantlardan üretir.
   * Response: ["V1","V2","V3"]
   */
  async getVersionOptions(productKey: string, supplierCode: string) {
    if (!productKey || !/^\d+\.\d+$/.test(productKey)) {
      throw new BadRequestException("Invalid productKey format (expected like 10.11)");
    }
    if (!supplierCode || !/^[A-Z]$/.test(supplierCode)) {
      throw new BadRequestException("Invalid supplierCode (expected A-Z)");
    }

    const items = await this.productModel.aggregate([
      { $match: { productKey, "variants.supplierCode": supplierCode } },
      { $unwind: "$variants" },
      { $match: { "variants.supplierCode": supplierCode } },
      { $group: { _id: "$variants.versionCode" } },

      // V1, V2, V10 gibi sıralamak için numeric part
      {
        $addFields: {
          sortN: {
            $toInt: {
              $substrBytes: ["$_id", 1, 10], // "V" sonrası
            },
          },
        },
      },
      { $sort: { sortN: 1 } },
      { $project: { _id: 0, versionCode: "$_id" } },
    ]);

    return items.map((x) => x.versionCode);
  }

  /**
   * 5) GET /products/by-key/:productKey/variants?... (paginate + populate)
   * Variant listesi: supplierCode/versionCode filtreli, sayfalı.
   */
  async listVariants(
    productKey: string,
    opts: { supplierCode?: string; versionCode?: string; page: number; limit: number },
  ) {
    if (!productKey || !/^\d+\.\d+$/.test(productKey)) {
      throw new BadRequestException("Invalid productKey format (expected like 10.11)");
    }

    const page = Number.isFinite(opts.page) && opts.page > 0 ? opts.page : 1;
    const limit = Number.isFinite(opts.limit) && opts.limit > 0 && opts.limit <= 200 ? opts.limit : 50;
    const skip = (page - 1) * limit;

    if (opts.supplierCode && !/^[A-Z]$/.test(opts.supplierCode)) {
      throw new BadRequestException("Invalid supplierCode (expected A-Z)");
    }
    if (opts.versionCode && !/^V\d+$/.test(opts.versionCode)) {
      throw new BadRequestException("Invalid versionCode (expected like V1)");
    }

    const variantMatch: any = {};
    if (opts.supplierCode) variantMatch["variants.supplierCode"] = opts.supplierCode;
    if (opts.versionCode) variantMatch["variants.versionCode"] = opts.versionCode;

    const pipeline: any[] = [
      { $match: { productKey } },

      // sadece variant listesi üretmek için unwind
      { $unwind: "$variants" },

      ...(Object.keys(variantMatch).length ? [{ $match: variantMatch }] : []),

      // supplier populate
      {
        $lookup: {
          from: "suppliers",
          localField: "variants.supplierId",
          foreignField: "_id",
          as: "supplier",
        },
      },
      { $unwind: "$supplier" },

      // material populate
      {
        $lookup: {
          from: "materials",
          localField: "variants.materialId",
          foreignField: "_id",
          as: "material",
        },
      },
      { $unwind: "$material" },

      // color populate
      {
        $lookup: {
          from: "colors",
          localField: "variants.colorId",
          foreignField: "_id",
          as: "color",
        },
      },
      { $unwind: "$color" },

      // projection (UI için)
      {
        $project: {
          _id: 0,
          productKey: "$productKey",
          productName: "$name",

          rawCode: "$variants.rawCode",
          supplierCode: "$variants.supplierCode",
          versionCode: "$variants.versionCode",
          measurements: "$variants.measurements",

          supplier: { _id: "$supplier._id", name: "$supplier.name" },
          material: { _id: "$material._id", name: "$material.name" },
          color: { _id: "$color._id", name: "$color.name", code: "$color.code" },
        },
      },

      // sıralama (rawCode güzel çalışır)
      { $sort: { rawCode: 1 } },

      // pagination + total tek seferde
      {
        $facet: {
          items: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: "count" }],
        },
      },
    ];

    const res = await this.productModel.aggregate(pipeline);

    const items = res[0]?.items ?? [];
    const total = res[0]?.total?.[0]?.count ?? 0;

    // productKey yoksa 404 vermek istersen:
    // total=0 iken gerçekten product yok mu, yoksa filtre mi boşalttı?
    // Bunu ayırmak için küçük bir kontrol:
    if (total === 0) {
      const exists = await this.productModel.exists({ productKey });
      if (!exists) throw new NotFoundException(`Product with key ${productKey} not found`);
    }

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }
}
