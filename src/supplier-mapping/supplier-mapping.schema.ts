import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type SupplierMappingDocument = HydratedDocument<SupplierMapping>;

@Schema({ timestamps: true })
export class SupplierMapping {
    // Product = 10.11
    @Prop({ required: true, trim: true, index: true })
    productKey: string;

    // A / B / C / F / J
    @Prop({
        required: true,
        trim: true,
        uppercase: true,
        minLength: 1,
        maxLength: 1,
        enum: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
        index: true,
    })
    code: string;

    // Gerçek firma
    @Prop({ type: Types.ObjectId, ref: "Supplier", required: true })
    supplierId: Types.ObjectId;
}

export const SupplierMappingSchema =
    SchemaFactory.createForClass(SupplierMapping);

// 🔐 Aynı product içinde aynı code bir kez olabilir
SupplierMappingSchema.index(
    { productKey: 1, code: 1 },
    { unique: true }
);
