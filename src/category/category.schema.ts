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

    @Prop()
    description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
