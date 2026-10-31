import { Type, Static } from '@sinclair/typebox';

// export const CreateUserBody = Type.Object({
//   email: Type.String({ format: 'email' }),
//   name: Type.Optional(Type.String()),
// });


// export type CreateUserBody = Static<typeof CreateUserBody>;

export const UserResponse = Type.Object({
  id: Type.String({ format: 'uuid' }),
  firstName: Type.String(),
  lastName: Type.String(),

  username: Type.String(),
  email: Type.String(),
  
  createdAt: Type.String(),
  updatedAt: Type.String()
});
