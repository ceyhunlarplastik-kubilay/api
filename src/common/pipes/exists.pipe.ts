import {
    PipeTransform,
    Injectable,
    NotFoundException,
    BadRequestException,
} from "@nestjs/common";
import { Model, Types } from "mongoose";

@Injectable()
export class ExistsPipe<T>
    implements PipeTransform<string, Promise<Types.ObjectId>> {
    constructor(
        private readonly model: Model<T>,
        private readonly entityName = "Resource"
    ) { }

    async transform(value: string): Promise<Types.ObjectId> {
        if (!Types.ObjectId.isValid(value)) {
            throw new BadRequestException(`Invalid ${this.entityName} id`);
        }

        const exists = await this.model.exists({ _id: value });
        if (!exists) {
            throw new NotFoundException(
                `${this.entityName} with id ${value} not found`
            );
        }

        return new Types.ObjectId(value);
    }
}
