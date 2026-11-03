import bcrypt from 'bcryptjs';
import type { PrismaClient } from '../../generated/prisma/client.js';
import {
  AuthLoginInput,
  AuthLoginSchema,
  CreateUserInput,
  CreateUserSchema,
  UserResponse, UserResponseSchema
} from "@quizzy/shared";
import { ConflictError, UnauthorizedError } from '../../errors.js';


export class AuthService {
  constructor(private prisma: PrismaClient) {}

    async register(input:unknown):Promise<UserResponse> {

    const data: CreateUserInput = CreateUserSchema.parse(input)

    const hashed = await bcrypt.hash(data.password, 10);
    // build the request

    let newUser

    try {
      newUser = await this.prisma.user.create({ data: { ...data, password: hashed } });
    } catch (e: any) {
      if (e.code === 'P2002') {
        throw new ConflictError('USER_EXISTS', 'Email or username already in use');
      }
      throw e;
    }

    return UserResponseSchema.parse({
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        createdAt: newUser.createdAt.toISOString(),
    })
    }

  async validateCredentials(input:unknown): Promise<UserResponse> {
    const data:AuthLoginInput = AuthLoginSchema.parse(input)


    const user = await this.prisma.user.findUnique({ where: { username: data.username } });

    const valid = user && (await bcrypt.compare(data.password, user.password));
    if (!user || !valid) {
      throw new UnauthorizedError(
        'INVALID_CREDENTIALS',
        'username or password may be wrong, try again'
      );
    }

    return UserResponseSchema.parse({
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt.toISOString(),
    })


  }
}