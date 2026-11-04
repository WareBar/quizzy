import { NotFoundError } from '../../errors.js';
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import type { ListArgs } from '../../plugins/query-builder.js';


export class CategoryService {
    constructor(private prisma: PrismaClient) {}


    async findById(id:string){
        const category = await this.prisma.category.findUnique({where:{id}})
        if (!category) throw new NotFoundError("CATEGORY_NOT FOUND",`Category with an ID of ${id} not found`)


        return category
    }

    async list(args: ListArgs) {
        const where = args.where as Prisma.CategoryWhereInput;

        const [results, total] = await Promise.all([
            this.prisma.category.findMany({
                where,
                orderBy: args.orderBy as Prisma.CategoryOrderByWithRelationInput,
                take: args.take,
                skip: args.skip,
            }),
            this.prisma.category.count({ where }),
        ]);

        return { results, total };
    }

}
