import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { ExistsPipe } from "../../common/pipes/exists.pipe";
import { Color, ColorDocument } from "../color.schema";

@Injectable()
export class ColorExistsPipe extends ExistsPipe<ColorDocument> {
    constructor(
        @InjectModel(Color.name)
        colorModel: Model<ColorDocument>
    ) {
        super(colorModel, "Color");
    }
}
