import { Type, Static } from '@sinclair/typebox';

export const RegisterBody = Type.Object({
  email: Type.String({ format: 'email' }),
  username: Type.String(),
  password: Type.String({ minLength: 8 }),
  firstName: Type.Optional(Type.String()),
  lastName: Type.Optional(Type.String()),
});

export type RegisterBody = Static<typeof RegisterBody>;

export const LoginBody = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String(),
});
export type LoginBody = Static<typeof LoginBody>;

// for the public eyes, this will be return alongside the token when authenticating
export const UserPublic = Type.Object({
  id: Type.String(),
  email: Type.String(),
  username: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  createdAt: Type.String(),
});


export const AuthResponse = Type.Object({
  token: Type.String(),
  user: UserPublic
//   id: Type.String(),
//   userName: Type.String(),
//   email:Type.String()
});

