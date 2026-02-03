import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Category, CategoryDocument } from "../category/category.schema";
import { slugify } from "../common/utils/slugify";

@Injectable()
export class AddCategorySlugMigration {
    constructor(
        @InjectModel(Category.name)
        private readonly categoryModel: Model<CategoryDocument>,
    ) { }

    async up() {
        const cursor = this.categoryModel.find({
            $or: [
                { slug: { $exists: false } },
                { slug: null },
                { slug: "" },
            ],
        }).cursor();

        let count = 0;

        for await (const category of cursor) {
            category.slug = `${category.code}-${slugify(category.name)}`;
            await category.save();
            count++;
        }

        console.log(`✅ Category slug migration completed: ${count} items updated`);
    }
}
