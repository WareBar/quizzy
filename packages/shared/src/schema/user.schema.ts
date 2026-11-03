import { z } from 'zod';

// for register
export const CreateUserSchema = z.object({
    avatar: z.string().optional(),
    email: z.email().min(1, 'Email is required'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

// what will be return after successfull registration
export const UserResponseSchema = CreateUserSchema.omit({ password: true }).extend({
  id: z.string().uuid(),  
  createdAt: z.string(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;