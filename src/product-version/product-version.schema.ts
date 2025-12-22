import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type ProductVersionDocument = HydratedDocument<ProductVersion>;

@Schema({ timestamps: true })
export class ProductVersion {
    // V1, V2
    @Prop({ required: true, trim: true })
    code: string;

    // PP, PPC, ABS => Material dokümanına referans
    @Prop({ type: Types.ObjectId, ref: "Material", required: true })
    material: Types.ObjectId;

    // RAL9005, RAL3020 => Color dokümanına referans
    @Prop({ type: Types.ObjectId, ref: "Color", required: true })
    color: Types.ObjectId;
}

export const ProductVersionSchema =
    SchemaFactory.createForClass(ProductVersion);
