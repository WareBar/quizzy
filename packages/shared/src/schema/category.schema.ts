import { z } from 'zod';

export const categorySortable = ['name', 'id'] as const;

export type CategorySortField = (typeof categorySortable)[number];

export const listCategoryQuery = z.object({
  name: z.string().min(1).max(100).optional(),
  search: z.string().min(1).max(100).optional(),

  sort: z.enum(categorySortable).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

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
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

export const CategoryResponseSchema = CreateCategorySchema.extend({
  id: z.uuid(),
});

export const CategoriesReponseSchema = z.array(CategoryResponseSchema);

export const CategoryListResponseSchema = z.object({
  status: z.literal('success'),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(CategoryResponseSchema),
});

export type CategoryResponse = z.infer<typeof CategoryResponseSchema>;
export type CategoryListResponse = z.infer<typeof CategoryListResponseSchema>;
