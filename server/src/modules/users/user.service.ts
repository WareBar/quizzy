import { PrismaClient } from '../../generated/prisma/client.js';
// import type { CreateUserBody } from './user.schema.js';

export class UserService {
  constructor(private prisma: PrismaClient) {}

  // create(data: CreateUserBody) {
  //   return this.prisma.user.create({ data });
  // }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }
}
