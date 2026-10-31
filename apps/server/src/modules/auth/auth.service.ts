import bcrypt from 'bcryptjs';
import type { PrismaClient } from '../../generated/prisma/client.js';
import type { RegisterBody, LoginBody } from './auth.schema.js';

export class AuthService {
  constructor(private prisma: PrismaClient) {}

    async register(data: RegisterBody) {
    const hashed = await bcrypt.hash(data.password, 10);
    // build the request

    return this.prisma.user.create({
        data: { ...data, password: hashed },
    });
    }

  async validateCredentials(data: LoginBody) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (!user) return null;

    const valid = await bcrypt.compare(data.password, user.password);
    return valid ? user: null
  }
}