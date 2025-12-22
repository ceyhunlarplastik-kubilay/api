import { z } from "zod";
import { CreateSupplierMappingSchema } from './create-supplier-mapping.dto';

export const UpdateSupplierMappingSchema = CreateSupplierMappingSchema.partial();

export type UpdateSupplierMappingDto = z.infer<typeof UpdateSupplierMappingSchema>;
