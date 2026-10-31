import { Type, Static } from '@sinclair/typebox';


export const CreateCategory = Type.Object({
    categoryName: Type.String()
})
export type CreateCategory = Static<typeof CreateCategory>;

export const CategoryResponse = Type.Object({
  id: Type.String({ format: 'uuid' }),
  categoryName: Type.String(),
})