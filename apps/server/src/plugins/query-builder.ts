import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';

export type FilterOperator =
  | 'equals'
  | 'not'
  | 'contains'
  | 'startsWith'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in';

export interface FilterDefinition {
  field?: string;
  fields?: readonly string[];
  op?: FilterOperator;
}

export type FilterConfig = Record<string, FilterDefinition>;

export interface ListQuery {
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
  limit?: number;
  offset?: number;
  [key: string]: unknown;
}

export interface BuildListArgsOptions {
  filters?: FilterConfig;
  sortable?: readonly string[];
  defaultSort?: string;
}

export interface ListArgs {
  where?: Record<string, unknown>;
  orderBy?: Record<string, 'asc' | 'desc'>;
  take?: number;
  skip?: number;
}

function buildCondition(op: FilterOperator, value: unknown): unknown {
  switch (op) {
    case 'equals': return value;
    case 'not': return { not: value };
    case 'contains': return { contains: value, mode: 'insensitive' };
    case 'startsWith': return { startsWith: value, mode: 'insensitive' };
    case 'gt': return { gt: value };
    case 'gte': return { gte: value };
    case 'lt': return { lt: value };
    case 'lte': return { lte: value };
    case 'in': return { in: Array.isArray(value) ? value : [value] };
    default:
      throw new Error(`Unknown filter operator: ${op}`);
  }
}

export function buildWhere(query: ListQuery, filters: FilterConfig = {}): Record<string, unknown> {
  const AND: Record<string, unknown>[] = [];

  for (const [param, def = {}] of Object.entries(filters)) {
    const value = query[param];
    if (value === undefined || value === null || value === '') continue;

    if (def.fields) {
      const op = def.op ?? 'contains';
      AND.push({
        OR: def.fields.map((field) => ({ [field]: buildCondition(op, value) })),
      });
    } else {
      const field = def.field ?? param;
      AND.push({ [field]: buildCondition(def.op ?? 'equals', value) });
    }
  }

  return AND.length ? { AND } : {};
}

export function buildListArgs(
  query: ListQuery,
  { filters = {}, sortable = [], defaultSort = 'createdAt' }: BuildListArgsOptions = {},
): ListArgs {
  const { sort, order = 'desc', page, page_size, limit = 20, offset = 0 } = query;

  const sortField = sortable.length === 0 || (sort && sortable.includes(sort)) ? sort : undefined;

  const usesPagePagination = page !== undefined || page_size !== undefined;
  const take = usesPagePagination ? (page_size ?? limit) : limit;
  const skip = usesPagePagination ? ((page ?? 1) - 1) * take : offset;

  return {
    where: buildWhere(query, filters),
    orderBy: { [sortField ?? defaultSort]: order },
    take,
    skip,
  };
}

declare module 'fastify' {
  interface FastifyInstance {
    buildWhere: typeof buildWhere;
    buildListArgs: typeof buildListArgs;
  }
}

export default fp(
  async function queryBuilder(fastify: FastifyInstance) {
    fastify.decorate('buildWhere', buildWhere);
    fastify.decorate('buildListArgs', buildListArgs);
  },
  { name: 'query-builder' },
);
