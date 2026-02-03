import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Product, ProductDocument } from "../products/product.schema";
import { slugify } from "../common/utils/slugify";

@Injectable()
export class AddProductSlugMigration {
    constructor(
        @InjectModel(Product.name)
        private readonly productModel: Model<ProductDocument>,
    ) { }

    async up() {
        const cursor = this.productModel.find({
            $or: [
                { slug: { $exists: false } },
                { slug: null },
                { slug: "" },
            ],
        }).cursor();

        let count = 0;

        for await (const product of cursor) {
            product.slug = slugify(product.name);
            await product.save();
            count++;
        }

        console.log(`✅ Product slug migration completed: ${count} items updated`);
    }
}
