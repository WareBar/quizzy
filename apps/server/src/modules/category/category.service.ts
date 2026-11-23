import { NotFoundError } from '../../errors.js';
import { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import type { ListArgs } from '../../plugins/query-builder.js';
import { PAYLOAD_TTL, stableHash, type AppCache } from '../../plugins/cache.js';
import type { CategoryResponse, CategoryWithCount } from '@quizzy/shared';

export class CategoryService {
    constructor(
        private prisma: PrismaClient,
        private cache: AppCache,
    ) {}

    async findById(id:string){
        const stamp = await this.cache.getStamp('category', 'all');
        const key = this.cache.key('category:all:detail', id, stamp);

        const cached = await this.cache.get<CategoryResponse>(key);
        if (cached) return cached;

        const category = await this.prisma.category.findUnique({where:{id}})
        if (!category) throw new NotFoundError("CATEGORY_NOT FOUND",`Category with an ID of ${id} not found`)

        await this.cache.set(key, category, PAYLOAD_TTL);
        return category
    }

    async list(args: ListArgs) {
        const hash = stableHash(args);
        const stamp = await this.cache.getStamp('category', 'all');
        const key = this.cache.key('category:all:list', hash, stamp);

        const cached = await this.cache.get<{ results: CategoryWithCount[]; total: number }>(key);
        if (cached) return cached;

        const where = args.where as Prisma.CategoryWhereInput;

        const [data, total] = await Promise.all([
            this.prisma.category.findMany({
                where,
                include:{
                    _count:{select:{questions:true}}
                },
                orderBy: args.orderBy as Prisma.CategoryOrderByWithRelationInput,
                take: args.take,
                skip: args.skip,
            }),
            this.prisma.category.count({ where }),
        ]);

        const results = data.map(({_count, ...category}) => ({
            ...category,
            questionCount: _count.questions,
        }))

        const value = { results, total };
        await this.cache.set(key, value, PAYLOAD_TTL);
        return value;
    }

}
