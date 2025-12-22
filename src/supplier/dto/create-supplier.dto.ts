import { z } from "zod";

export const CreateSupplierSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
}).strict();

export type CreateSupplierDto = z.infer<typeof CreateSupplierSchema>;
    