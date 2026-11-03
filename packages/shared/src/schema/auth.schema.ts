import {z} from "zod"

export const AuthLoginSchema = z.object({
  username: z.string(),
  password: z.string(),
});


export type AuthLoginInput = z.infer<typeof AuthLoginSchema>;

export const AuthResponseSchema = z.object({
    token: z.string(),
})

export type AuthResponse = z.infer<typeof AuthResponseSchema>