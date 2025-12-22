import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type MaterialDocument = HydratedDocument<Material>;

@Schema({ timestamps: true })
export class Material {
    // PP, PPC, ABS gibi kısa kod
    @Prop({ required: true, trim: true, uppercase: true, unique: true })
    code: string;

    // İstersen daha okunaklı isim: Polypropylene vs.
    @Prop({ trim: true })
    name?: string;

    @Prop({ default: true })
    isActive: boolean;
}

export const MaterialSchema = SchemaFactory.createForClass(Material);
