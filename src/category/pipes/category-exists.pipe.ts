import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { ExistsPipe } from "../../common/pipes/exists.pipe";
import { Category, CategoryDocument } from "../category.schema";

@Injectable()
export class CategoryExistsPipe extends ExistsPipe<CategoryDocument> {
    constructor(
        @InjectModel(Category.name)
        categoryModel: Model<CategoryDocument>
    ) {
        super(categoryModel, "Category");
    }
}
