import { z } from "zod";
import { zMongoId } from "src/common/validation/zod-mongo-id";

export const CreateSupplierMappingSchema = z.object({
    productKey: z.string().regex(/^\d+\.\d+$/, "Invalid product key (e.g. 10.11)"),
    code: z.string().length(1),
    supplierId: zMongoId,
});

export type CreateSupplierMappingDto =
    z.infer<typeof CreateSupplierMappingSchema>;
