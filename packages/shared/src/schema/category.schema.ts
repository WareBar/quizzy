import { z } from 'zod';
import { createListResponseSchema, listPaginationSchema } from './pagination.schema.js';

export const categorySortable = ['name', 'id'] as const;

export type CategorySortField = (typeof categorySortable)[number];

export const listCategoryQuery = z
  .object({
    name: z.string().min(1).max(100).optional(),
    search: z.string().min(1).max(100).optional(),

    sort: z.enum(categorySortable).default('name'),
  })
  .extend(listPaginationSchema.shape);

export type ListCategoryQuery = z.infer<typeof listCategoryQuery>;

export const categoryFilters = {
  name: {},
  search: {
    fields: ['name'],
    op: 'contains',
  },
} as const;

export const CreateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().min(1, 'Category description is required')
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').optional(),
  description: z.string().min(1, 'Category description is required').optional(),
});

export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;

export const CategoryResponseSchema = CreateCategorySchema.extend({
  id: z.uuid(),
});

export const CategoryWithCountSchema = CategoryResponseSchema.extend({
  questionCount: z.number().int(),
})


export type CategoryWithCount = z.infer<typeof CategoryWithCountSchema>


export const CategoriesReponseSchema = z.array(CategoryResponseSchema);

export const CategoryListResponseSchema = createListResponseSchema(CategoryResponseSchema);
export const CategoryWithCountListResponseSchema = createListResponseSchema(CategoryWithCountSchema)

export type CategoryResponse = z.infer<typeof CategoryResponseSchema>;
export type CategoryListResponse = z.infer<typeof CategoryListResponseSchema>;
export type CategoryWithCountListResponse = z.infer<typeof CategoryWithCountListResponseSchema>
