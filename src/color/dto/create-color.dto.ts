import { z } from "zod";

export const CreateColorSchema = z.object({
    code: z
        .string()
        .regex(/^RAL\d{4}$/, "Color code must be a valid RAL code (e.g. RAL9005)"),

    name: z
        .string()
        .min(1, "Color name is required"),

    hex: z
        .string()
        .regex(/^#([0-9A-Fa-f]{6})$/, "Hex must be a valid color code (#RRGGBB)"),

    rgcb: z
        .string()
        .regex(/^\d{1,3},\d{1,3},\d{1,3}$/, "RGB must be in format 0-255,0-255,0-255")
        .optional(),
});

export type CreateColorDto = z.infer<typeof CreateColorSchema>;
