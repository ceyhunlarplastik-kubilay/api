import { z } from "zod";
import { zMongoId } from "src/common/validation/zod-mongo-id";
import { ProductMeasurementSchema, ProductAssetSchema } from "./create-product.dto"; // reuse ediyorsan

export const AddVariantSchema = z.object({
    rawCode: z.string().min(1),
    versionCode: z.string().min(1),

    materialId: zMongoId,
    colorId: zMongoId,

    measurements: z.array(ProductMeasurementSchema).min(1),
    assets: z.array(ProductAssetSchema).default([]),
});

export type AddVariantDto = z.infer<typeof AddVariantSchema>;
