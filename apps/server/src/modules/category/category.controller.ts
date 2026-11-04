import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { categoryFilters, categorySortable, type ListCategoryQuery } from '@quizzy/shared';
import { CategoryService } from './category.service.js';

export class CategoryController {
    constructor(
        private categoryService: CategoryService,
        private fastify: FastifyInstance,
    ) {}

    findById = (id:string) => {
    return this.categoryService.findById(id)
  }

  list = async (
    request: FastifyRequest<{ Querystring: ListCategoryQuery }>,
    reply: FastifyReply,
  ) => {
    const query = request.query;
    const args = this.fastify.buildListArgs(query, {
      filters: categoryFilters,
      sortable: categorySortable,
      defaultSort: categorySortable[0],
    });

    const { results, total } = await this.categoryService.list(args);

    const page = query.page;
    const pageSize = query.page_size;
    const totalPages = Math.ceil(total / pageSize);

    return reply.send({
      status: 'success',
      total,
      page,
      page_size: pageSize,
      total_pages: totalPages,
      next: page < totalPages ? this.pageLink(request.url, page + 1, pageSize) : null,
      previous: page > 1 ? this.pageLink(request.url, page - 1, pageSize) : null,
      results,
    });
  };

  private pageLink(url: string, page: number, pageSize: number) {
    const [pathname, search = ''] = url.split('?');
    const params = new URLSearchParams(search);
    params.set('page', String(page));
    params.set('page_size', String(pageSize));

    return `${pathname}?${params.toString()}`;
  }
}
