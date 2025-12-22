import { PipeTransform, ArgumentMetadata, BadRequestException } from "@nestjs/common";
import { ZodType, ZodError } from "zod";

export class ZodValidationPipe<T> implements PipeTransform {
    constructor(private schema: ZodType<T>) { }

    transform(value: unknown, metadata: ArgumentMetadata): T {
        try {
            return this.schema.parse(value);
        } catch (error) {
            if (error instanceof ZodError) {
                throw new BadRequestException({
                    message: "Validation failed",
                    errors: error.issues.map(e => ({
                        field: e.path.join("."),
                        message: e.message,
                    })),
                });
            }
            throw error;
        }
    }
}
