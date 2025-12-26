import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../products/product.schema';

@Injectable()
export class AddProductAssetsMigration {
    constructor(@InjectModel(Product.name) private readonly productModel: Model<ProductDocument>) { }

    async up() {
        await this.productModel.updateMany(
            {},
            { $set: { "variants.$[elem].assets": [] } },
            { arrayFilters: [{ "elem.assets": { $exists: false } }] }
        );
    }

    async down() {
        await this.productModel.updateMany(
            {},
            { $unset: { "variants.$[].assets": 1 } },
        );
    }
}
