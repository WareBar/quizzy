import type { PrismaClient } from '../../generated/prisma/client.js';
import type { CreateCategory } from './category.schema.js';
import { ConflictError } from '../../errors.js';

export class CategoryService {
    constructor(private prisma: PrismaClient){}

    async create(data: CreateCategory){
        const existing = await this.prisma.category.findFirst({where:{categoryName:data.categoryName}})
        if (existing){
            throw new ConflictError('CATEGORY_ALREADY_EXISTS', `Category "${data.categoryName}" already exists`)
        }
        return this.prisma.category.create({data})
    }

    list() {
        return this.prisma.category.findMany()
    }
}


