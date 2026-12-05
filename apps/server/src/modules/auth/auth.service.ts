import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '../../generated/prisma/client.js';
import {
  AuthLoginSchema,
  CreateUserSchema,
  GoogleProfileSchema,
  type AuthLoginInput,
  type CreateUserInput,
  type UserResponse,
  type GoogleProfileInput
} from '@quizzy/shared';
import { ConflictError, UnauthorizedError } from '../../errors.js';
import { toUserResponse } from '../users/user.mapper.js';
import { createOpaqueToken, durationToSeconds, hashToken } from './auth.cookies.js';

export class AuthService {
  constructor(
    private prisma: PrismaClient,
    private fastify: FastifyInstance
  ) {}

  async register(input: unknown): Promise<UserResponse> {
    const data: CreateUserInput = CreateUserSchema.parse(input);
    const hashed = await bcrypt.hash(data.password, 10);

    try {
      const newUser = await this.prisma.user.create({
        data: { ...data, password: hashed },
      });
      return toUserResponse(newUser);
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictError('USER_EXISTS', 'Email or username already in use');
      }
      throw error;
    }
  }

  async validateCredentials(input: unknown): Promise<UserResponse> {
    const data: AuthLoginInput = AuthLoginSchema.parse(input);
    const user = await this.prisma.user.findUnique({
      where: { username: data.username },
    });

    const valid = user?.password ? await bcrypt.compare(data.password, user.password) : false;
    
    if (!user || !valid) {
      throw new UnauthorizedError(
        'INVALID_CREDENTIALS',
        'username or password may be wrong, try again'
      );
    }

    return toUserResponse(user);
  }


  // google login
  async googleLogin(input: unknown): Promise<UserResponse>{
    const parsed = GoogleProfileSchema.safeParse(input)

    if (!parsed.success) {
      throw new UnauthorizedError('INVALID_GOOGLE_PROFILE', 'Google account could not be verified');
    }

    const profile: GoogleProfileInput = parsed.data


    const existing = await this.prisma.user.findUnique({
      where:{googleId:profile.sub}
    })
    
    if (existing) return toUserResponse(existing)


    try{
      const user = await this.prisma.user.create({
        data:{
          googleId: profile.sub,
          email: profile.email,
          username: `user_${randomUUID().replaceAll('-','').slice(0,12)}`,
          firstName: profile.given_name ?? null,
          lastName: profile.family_name ?? null,
          avatar: profile.picture ?? null,
        },
      });
      return toUserResponse(user)
    } catch(error: any){
      if (error.code === 'P2002') {
        throw new ConflictError('USER_EXISTS', 'An account with this email already exists');
      }
      throw error;
    }

  }


  async findUserById(userId: string): Promise<UserResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedError('UNAUTHORIZED', 'User no longer exists');
    return toUserResponse(user);
  }

  signAccessToken(user: UserResponse): string {
    return this.fastify.jwt.sign({ id: user.id, email: user.email });
  }

  async createRefreshSession(userId: string): Promise<string> {
    const token = createOpaqueToken();
    await this.prisma.refreshSession.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        familyId: randomUUID(),
        expiresAt: new Date(
          Date.now() + durationToSeconds(this.fastify.config.REFRESH_TOKEN_TTL) * 1000
        ),
      },
    });
    return token;
  }

  async rotateRefreshSession(
    token: string
  ): Promise<{ user: UserResponse; refreshToken: string }> {
    const tokenHash = hashToken(token);
    const session = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    });

    if (!session) {
      throw new UnauthorizedError('INVALID_REFRESH_TOKEN', 'Refresh token is invalid');
    }

    const now = new Date();
    if (session.revokedAt || session.expiresAt.getTime() <= now.getTime()) {
      await this.revokeFamily(session.familyId);
      throw new UnauthorizedError('INVALID_REFRESH_TOKEN', 'Refresh token is no longer valid');
    }

    const refreshToken = createOpaqueToken();
    const nextHash = hashToken(refreshToken);

    await this.prisma.$transaction([
      this.prisma.refreshSession.update({
        where: { id: session.id },
        data: { revokedAt: now, replacedByHash: nextHash },
      }),
      this.prisma.refreshSession.create({
        data: {
          userId: session.userId,
          tokenHash: nextHash,
          familyId: session.familyId,
          expiresAt: new Date(
            Date.now() + durationToSeconds(this.fastify.config.REFRESH_TOKEN_TTL) * 1000
          ),
        },
      }),
    ]);

    const user = await this.findUserById(session.userId);
    return { user, refreshToken };
  }

  async revokeRefreshSession(token: string): Promise<void> {
    const tokenHash = hashToken(token);
    const session = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    });
    if (!session) return;
    await this.revokeFamily(session.familyId);
  }

  private async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshSession.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
