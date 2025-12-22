// src/colors/ral-color.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type ColorDocument = HydratedDocument<Color>;

@Schema({ timestamps: true })
export class Color {
    // RAL9005
    @Prop({
        required: true,
        unique: true,
        match: /^RAL\d{4}$/,
    })
    code: string;

    // Jet Black
    @Prop({ required: true })
    name: string;

    // #0A0A0A
    @Prop({ required: true })
    hex: string;

    // Optional
    @Prop()
    rgb?: string;
}

export const ColorSchema = SchemaFactory.createForClass(Color);
