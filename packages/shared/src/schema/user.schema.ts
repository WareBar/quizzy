import { z } from 'zod';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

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

export const UpdateUserSchema = z.object({
  avatar: z.string().optional().nullable(),
  email: z.email().min(1, 'Email is required').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  firstName: z.string().min(1, 'First name is required').optional().nullable(),
  lastName: z.string().min(1, 'Last name is required').optional().nullable(),
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// what will be return after successfull registration
export const UserResponseSchema = CreateUserSchema.omit({ password: true }).extend({
  id: z.uuid(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;

export const UsersResponseSchema = z.array(UserResponseSchema);

export const UserListResponseSchema = createListResponseSchema(UserResponseSchema);

export type UserListResponse = z.infer<typeof UserListResponseSchema>;


// stats
export const UserStats = z.object({
  label: z.string(),
  subLabel: z.string(),
  value: z.string()
})

export const UserStatsList = z.array(UserStats)

export type UserStatsResponse = z.infer<typeof UserStats>
export type UserStatsListResponse = z.infer<typeof UserStatsList>
