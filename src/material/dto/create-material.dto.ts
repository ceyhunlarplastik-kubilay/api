import { z } from "zod";

export const CreateMaterialSchema = z.object({
    code: z
        .string()
        .min(1)
        .max(10),
    name: z
        .string()
        .min(1)
        .max(100)
        .optional(),
    isActive: z
        .boolean()
        .optional()
        .default(true),
});

export type CreateMaterialDto = z.infer<typeof CreateMaterialSchema>;
