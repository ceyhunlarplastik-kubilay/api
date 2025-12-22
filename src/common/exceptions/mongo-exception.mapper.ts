import {
    BadRequestException,
    ConflictException,
    InternalServerErrorException,
    HttpException,
} from "@nestjs/common";
import { Error as MongooseError } from "mongoose";

export function mongoExceptionMapper(error: any): never {

    // ✅ ZATEN HttpException ise dokunma
    if (error instanceof HttpException) {
        throw error;
    }

    // 🔴 Duplicate key (unique index)
    if (error?.code === 11000) {
        throw new ConflictException({
            message: "Record already exists",
            errors: error.keyValue ?? null,
        });
    }

    // 🔴 Invalid ObjectId
    if (error instanceof MongooseError.CastError) {
        throw new BadRequestException({
            message: "Invalid ID format",
            errors: {
                field: error.path,
                value: error.value,
            },
        });
    }

    // 🔴 Mongoose schema validation
    if (error instanceof MongooseError.ValidationError) {
        const errors = Object.values(error.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));

        throw new BadRequestException({
            message: "Validation failed",
            errors,
        });
    }

    // 🔴 Unknown DB error
    throw new InternalServerErrorException({
        message: "Database error",
    });
}
