import { z } from "zod";
import { CreateColorSchema } from "./create-color.dto";

export const UpdateColorSchema = CreateColorSchema.partial();

export type UpdateColorDto = z.infer<typeof UpdateColorSchema>;
