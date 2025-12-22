import { z } from "zod";

export const CreateCategorySchema = z.object({
    code: z.number().int().positive(),
    name: z.string().min(1),
    description: z.string().optional(),
}).strict();

export type CreateCategoryDto = z.infer<typeof CreateCategorySchema>;
