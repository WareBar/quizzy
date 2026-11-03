// user.mapper.ts
import type { User } from '../../generated/prisma/client.js';
import { UserResponseSchema, type UserResponse } from '@quizzy/shared';

export const toUserResponse = (user: User): UserResponse =>
  UserResponseSchema.parse({
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar ?? undefined,
    createdAt: user.createdAt.toISOString(),
  });