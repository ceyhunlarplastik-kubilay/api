import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { ExistsPipe } from "../../common/pipes/exists.pipe";
import { Material, MaterialDocument } from "../material.schema";

@Injectable()
export class MaterialExistsPipe extends ExistsPipe<MaterialDocument> {
    constructor(
        @InjectModel(Material.name)
        materialModel: Model<MaterialDocument>
    ) {
        super(materialModel, "Material");
    }
}
