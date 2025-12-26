import { z } from "zod";
import { zMongoId } from "src/common/validation/zod-mongo-id";
import { MeasurementType, ProductAssetType } from "../product.schema";

export const ProductMeasurementSchema = z
    .object({
        code: z.string().min(1),
        type: z.enum(Object.values(MeasurementType) as [string, ...string[]]),

        value: z.coerce.number().min(0).optional(),
        unit: z.string().optional(),

        nominal: z.coerce.number().min(0).optional(),
        pitch: z.coerce.number().min(0).optional(),
    })
    .superRefine((m, ctx) => {
        const linearTypes = [MeasurementType.DIAMETER, MeasurementType.THICKNESS, MeasurementType.PROFILE_THICKNESS, MeasurementType.LENGTH, MeasurementType.WIDTH];

        if (linearTypes.includes(m.type as any)) {
            if (m.value === undefined) {
                ctx.addIssue({ path: ["value"], message: "value is required", code: "custom" });
            }
            if (!m.unit) {
                ctx.addIssue({ path: ["unit"], message: "unit is required", code: "custom" });
            }
        }

        if (m.type === MeasurementType.METRIC) {
            if (m.nominal === undefined) {
                ctx.addIssue({ path: ["nominal"], message: "nominal is required for METRIC", code: "custom" });
            }
        }
    });

export const ProductAssetSchema = z.object({
    type: z.enum(Object.values(ProductAssetType) as [string, ...string[]]),
    key: z.string().min(1),
    url: z.url(),
    mimeType: z.string().optional(),
    size: z.number().min(0).optional(),
    isPrimary: z.boolean().default(false).optional(),
});

export const CreateProductVariantSchema = z.object({
    rawCode: z.string().min(1),
    versionCode: z.string().min(1),

    materialId: zMongoId,
    colorId: zMongoId,

    measurements: z.array(ProductMeasurementSchema).min(1),
    assets: z.array(ProductAssetSchema).default([]),
});

export const CreateProductSchema = z.object({
    // artık 10.11 (supplier içermez)
    productKey: z.string().regex(/^\d+\.\d+$/, "Invalid productKey (e.g. 10.11)"),

    name: z.string().min(1),
    description: z.string().optional(),

    categoryId: zMongoId,
    seriesNumber: z.string().min(1),

    mainImage: z.object({
        url: z.url(),
        s3Key: z.string().min(1),
    }).optional(),

    variants: z.array(CreateProductVariantSchema).min(1),
});

export type CreateProductDto = z.infer<typeof CreateProductSchema>;
