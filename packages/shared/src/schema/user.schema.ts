import { z } from 'zod';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';
import { GenericStat } from './stats.schema.js';

export const userSortable = [
  'id',
  'username',
  'email',
  'firstName',
  'lastName',
  'createdAt',
  'updatedAt',
] as const;

export type UserSortField = (typeof userSortable)[number];

export const listUserQuery = z
  .object({
    username: z.string().min(1).max(100).optional(),
    email: z.email().optional(),
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(userSortable).default('createdAt'),
  })
  .extend(listPaginationSchema.shape);

export type ListUserQuery = z.infer<typeof listUserQuery>;

export const userFilters = {
  username: { op: 'contains' },
  email: { op: 'contains' },
  firstName: { op: 'contains' },
  lastName: { op: 'contains' },
  search: {
    fields: ['username', 'email', 'firstName', 'lastName'],
    op: 'contains',
  },
} as const;

// for register
export const CreateUserSchema = z.object({
  avatar: z.string().optional().nullable(),
  email: z.email().min(1, 'Email is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required').optional().nullable(),
  lastName: z.string().min(1, 'Last name is required').optional().nullable(),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_MAX_DATA_URI_LENGTH = Math.ceil((AVATAR_MAX_BYTES * 4) / 3) + 64;
const avatarDataUriPattern = /^data:image\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=\s]+)$/i;

export const UpdateUserSchema = z.object({
  avatar: z.string().max(AVATAR_MAX_DATA_URI_LENGTH).optional().nullable(),
  avatarFileType: z.enum(['link', 'file']).optional(),
  email: z.email().min(1, 'Email is required').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  firstName: z.string().min(1, 'First name is required').optional().nullable(),
  lastName: z.string().min(1, 'Last name is required').optional().nullable(),
}).superRefine((value, ctx) => {
  const avatar = value.avatar;
  if (!avatar) return;

  if (value.avatarFileType === 'file') {
    const match = avatarDataUriPattern.exec(avatar);
    if (!match) {
      ctx.addIssue({
        code: 'custom',
        path: ['avatar'],
        message: 'Avatar must be a base64 data URI image',
      });
      return;
    }
    const decodedLength = Math.floor((match[1].replace(/\s/g, '').length * 3) / 4);
    if (decodedLength > AVATAR_MAX_BYTES) {
      ctx.addIssue({
        code: 'custom',
        path: ['avatar'],
        message: 'Avatar must be 5 MB or smaller',
      });
    }
    return;
  }

  try {
    const url = new URL(avatar);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Invalid protocol');
    }
  } catch {
    ctx.addIssue({
      code: 'custom',
      path: ['avatar'],
      message: 'Avatar link must be a valid http(s) URL',
    });
  }
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// what will be return after successfull registration
export const UserResponseSchema = CreateUserSchema.omit({ password: true }).extend({
  id: z.uuid(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;

export const AnsweredByUserSchema = z.object({
  id: z.uuid(),
  avatar: z.string().nullable(),
  username: z.string(),
});

export type AnsweredByUser = z.infer<typeof AnsweredByUserSchema>;

export const UsersResponseSchema = z.array(UserResponseSchema);

export const UserListResponseSchema = createListResponseSchema(UserResponseSchema);

export type UserListResponse = z.infer<typeof UserListResponseSchema>;


export const ChangePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string(),
  confirmPassword: z.string(),
})

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;

export const SuccessMessageSchema = z.object({
  message:z.string()
})


// stats
export const UserStats = GenericStat

export const UserStatsList = z.array(UserStats)

export type UserStatsResponse = z.infer<typeof UserStats>
export type UserStatsListResponse = z.infer<typeof UserStatsList>
