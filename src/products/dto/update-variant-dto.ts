import { z } from "zod";
import { zMongoId } from "src/common/validation/zod-mongo-id";
import { ProductMeasurementSchema, ProductAssetSchema } from "./create-product.dto";

export const UpdateVariantSchema = z.object({
    // versionCode değişebilir mi? Domain kararına göre:
    // Eğer değişmemeli dersen bunu kaldır.
    versionCode: z.string().min(1).optional(),

    materialId: zMongoId.optional(),
    colorId: zMongoId.optional(),

    measurements: z.array(ProductMeasurementSchema).min(1).optional(),
    assets: z.array(ProductAssetSchema).default([]).optional(),
}).strict();

export type UpdateVariantDto = z.infer<typeof UpdateVariantSchema>;
