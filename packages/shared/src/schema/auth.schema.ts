import { z } from 'zod';
import { UserResponseSchema } from './user.schema.js';

export const AuthLoginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type AuthLoginInput = z.infer<typeof AuthLoginSchema>;

export const GoogleProfileSchema = z.object({
  sub: z.string(),
  email: z.string(),
  email_verified: z.literal(true),
  given_name: z.string().optional(),
  family_name: z.string().optional(),
  picture: z.string().optional(),
});

export type GoogleProfileInput = z.infer<typeof GoogleProfileSchema>;


export const GoogleLoginSchema = z.object({
  token: z.string().min(1),
});
export type GoogleLoginInput = z.infer<typeof GoogleLoginSchema>;

export const AuthResponseSchema = UserResponseSchema;

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const CsrfResponseSchema = z.object({
  csrfToken: z.string(),
});

export type CsrfResponse = z.infer<typeof CsrfResponseSchema>;
