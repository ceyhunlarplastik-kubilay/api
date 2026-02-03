import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
    // 10 → category code (ürün kodunun ilk parçası)
    @Prop({ type: Number, required: true, unique: true })
    code: number;

    @Prop({ required: true, trim: true })
    name: string;

    @Prop({
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
        unique: true, // ⬅️ BUNU EKLEMENİ ÖNERİRİM
    })
    slug: string;


    @Prop()
    description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
