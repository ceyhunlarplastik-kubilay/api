import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type SupplierDocument = HydratedDocument<Supplier>;

@Schema({ timestamps: true })
export class Supplier {
    // Gerçek firma adı
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({ trim: true })
    description?: string;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);

// Aynı firmayı iki kez açmayalım
SupplierSchema.index({ name: 1 }, { unique: true });
