import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

/**
 * Measurement type'ları
 */
export enum MeasurementType {
    DIAMETER = "DIAMETER",
    THICKNESS = "THICKNESS",
    PROFILE_THICKNESS = "PROFILE_THICKNESS",
    LENGTH = "LENGTH",
    WIDTH = "WIDTH",
    METRIC = "METRIC",
}

/**
 * Product Asset Type'ları
 */
export enum ProductAssetType {
    IMAGE = "IMAGE",
    GIF = "GIF",
    TECHNICAL_DRAWING = "TECHNICAL_DRAWING",
    CERTIFICATE = "CERTIFICATE",
    MODEL_3D = "MODEL_3D",
    VIDEO = "VIDEO",
}

export type ProductDocument = HydratedDocument<Product>;

/**
 * Embedded Measurement (Variant'a bağlı)
 */
const ProductMeasurementSchema = {
    code: { type: String, required: true, trim: true }, // "1", "14", "M4"
    type: { type: String, enum: Object.values(MeasurementType), required: true },

    // DIAMETER / THICKNESS / LENGTH
    value: { type: Number, min: 0 },
    unit: { type: String, trim: true },

    // METRIC (M4, M6...): nominal=4, pitch=0.7 gibi
    nominal: { type: Number, min: 0 },
    pitch: { type: Number, min: 0 },
} as const;


/**
 * Embedded Product Asset (Variant'a bağlı)
 */
const ProductAssetSchema = {
    type: {
        type: String,
        enum: Object.values(ProductAssetType),
        required: true,
    },

    key: {
        type: String,
        required: true,
        trim: true,
        // S3 key / path (ileride)
    },

    url: {
        type: String,
        required: true,
        trim: true,
    },

    mimeType: { type: String, trim: true },
    size: { type: Number, min: 0 }, // bytes

    // UI için
    isPrimary: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
} as const;



/**
 * Embedded Product Variant (SKU)
 */
const ProductVariantSchema = {
    // 10.11.C.V1.1
    rawCode: { type: String, required: true, trim: true },

    // C / B / F ...
    supplierCode: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        minLength: 1,
        maxLength: 1,
        enum: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
    },

    // SupplierMapping ile resolve edilen gerçek firma
    supplierId: { type: Types.ObjectId, ref: "Supplier", required: true },

    // V1, V2 ... (product'a özel)
    versionCode: { type: String, required: true, trim: true },

    materialId: { type: Types.ObjectId, ref: "Material", required: true },
    colorId: { type: Types.ObjectId, ref: "Color", required: true },

    measurements: { type: [ProductMeasurementSchema], required: true, default: [] },

    assets: {
        type: [ProductAssetSchema],
        default: [],
    },
} as const;

@Schema({ timestamps: true })
export class Product {
    /**
     * Ürün ailesi anahtarı (supplier içermez)
     * Örn: "10.11"
     */
    @Prop({ required: true, trim: true, unique: true, index: true })
    productKey: string;

    @Prop({ required: true, trim: true })
    name: string;

    @Prop({
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
    })
    slug: string;

    @Prop({ trim: true })
    description?: string;

    // 10 → Category
    @Prop({ type: Types.ObjectId, ref: "Category", required: true, index: true })
    categoryId: Types.ObjectId;

    // 11 → ürün serisi
    @Prop({ type: String, required: true, trim: true, index: true })
    seriesNumber: string;

    @Prop({
        type: {
            url: { type: String, required: true },
            s3Key: { type: String, required: true },
        },
        _id: false,
    })
    mainImage?: {
        url: string;
        s3Key: string;
    };

    /**
     * Ürün varyantları (SKU’lar)
     */
    @Prop({ type: [ProductVariantSchema], required: true, default: [] })
    variants: Array<{
        rawCode: string;
        supplierCode: string;
        supplierId: Types.ObjectId;
        versionCode: string;
        materialId: Types.ObjectId;
        colorId: Types.ObjectId;
        measurements: Array<{
            code: string;
            type: MeasurementType;
            value?: number;
            unit?: string;
            nominal?: number;
            pitch?: number;
        }>;
        assets: Array<{
            type: ProductAssetType;
            url: string;
            s3Key: string;
            filename?: string;
            mimeType?: string;
            size?: number;
            issuedAt?: Date;
            expiresAt?: Date;
        }>;
    }>;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

/**
 * Aynı rawCode (SKU) sistemde bir kere olabilir
 */
ProductSchema.index({ "variants.rawCode": 1 }, { unique: true, sparse: true });
ProductSchema.index({ categoryId: 1, slug: 1 });

/**
 * SupplierCode aynı productKey içinde birden fazla olabilir (B/C/F/J)
 * Variant bazında duplicate engeli rawCode ile sağlanır.
 */
