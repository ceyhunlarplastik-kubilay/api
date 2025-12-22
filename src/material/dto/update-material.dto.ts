import { z } from "zod";
import { CreateMaterialSchema } from "./create-material.dto";

export const UpdateMaterialSchema = CreateMaterialSchema.partial();

export type UpdateMaterialDto = z.infer<typeof UpdateMaterialSchema>;
