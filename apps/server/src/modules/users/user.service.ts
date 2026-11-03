import { NotFoundError } from '../../errors.js';
import { PrismaClient } from '../../generated/prisma/client.js';
import { toUserResponse } from './user.mapper.js';

export class UserService {
  constructor(private prisma: PrismaClient) {}


  async findById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError("USER_NOT_FOUND",`User with an id of ${id} not found`)

    return toUserResponse(user);
  }

  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }
}
