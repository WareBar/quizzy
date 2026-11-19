import type { FastifyPluginAsync } from 'fastify';
import { AnalyticsController } from './analytics.controller.js';
import { AnalyticsService } from './analytics.service.js';
import {
  pointsActivityQuery,
  PointsActivityResponseSchema,
  type PointsActivityQuery,
  WeeklyLeaderboardsLimit,
  type WeeklyLeaderboardsQuery,
  LeaderboardListSchema,
  CategoryInsightSchema,
  categoriesAnsweredQuery,
  type CategoriesAnsweredQuery,
  CategoriesAnsweredResponseSchema,
  AnswersGroupByCategoryListSchema,
} from '@quizzy/shared';

const analyticsRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new AnalyticsService(fastify.prisma);
  const controller = new AnalyticsController(service);

  fastify.get<{ Querystring: PointsActivityQuery }>(
    '/pointsActivity',
    {
      onRequest: [fastify.authenticate],
      schema: {
        querystring: pointsActivityQuery,
        response: { 200: PointsActivityResponseSchema },
      },
    },
    controller.pointsActivity,
  );

  fastify.get<{ Querystring: WeeklyLeaderboardsQuery }>(
    '/weeklyLeaderboards',
    {
      schema: {
        querystring: WeeklyLeaderboardsLimit,
        response: { 200: LeaderboardListSchema },
      },
    },
    controller.weeklyLeaderboards,
  );

  fastify.get(
    '/categoryInsight',
    {
      onRequest: [fastify.authenticate],
      schema: {
        response: { 200: CategoryInsightSchema },
      },
    },
    controller.categoryInsight,
  );

  fastify.get<{ Querystring: CategoriesAnsweredQuery }>(
    '/categoriesAnswered',
    {
      onRequest: [fastify.authenticate],
      schema: {
        querystring: categoriesAnsweredQuery,
        response: { 200: CategoriesAnsweredResponseSchema },
      },
    },
    controller.categoriesAnswered,
  );

  fastify.get(
    '/answersGroupByCategory',
    {
      onRequest:[fastify.authenticate],
      schema:{
        response:{
          200: AnswersGroupByCategoryListSchema
        }
      }
    }, controller.answersGroupByCategory
  )

};

export default analyticsRoutes;
