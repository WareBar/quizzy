import { z } from 'zod';
import { UserResponseSchema } from './user.schema.js';

export const AuthLoginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type AuthLoginInput = z.infer<typeof AuthLoginSchema>;

export const AuthResponseSchema = UserResponseSchema;

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const CsrfResponseSchema = z.object({
  csrfToken: z.string(),
});

export type CsrfResponse = z.infer<typeof CsrfResponseSchema>;
