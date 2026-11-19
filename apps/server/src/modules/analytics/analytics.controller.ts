import type { FastifyRequest, FastifyReply } from 'fastify';
import { AnalyticsService } from './analytics.service.js';
import type {
  CategoriesAnsweredQuery,
  PointsActivityQuery,
  WeeklyLeaderboardsQuery,
} from '@quizzy/shared';

export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  pointsActivity = async (
    request: FastifyRequest<{ Querystring: PointsActivityQuery }>,
    reply: FastifyReply,
  ) => {
    const { id } = request.user;
    const { type } = request.query;
    return this.analyticsService.pointsActivity(id, type);
  };

  weeklyLeaderboards = async (
    request: FastifyRequest<{ Querystring: WeeklyLeaderboardsQuery }>,
    reply: FastifyReply,
  ) => {
    const { limit } = request.query;
    return this.analyticsService.weeklyLeaderboard(limit);
  };

  categoryInsight = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    return this.analyticsService.categoryInsight(request.user.id);
  };

  categoriesAnswered = async (
    request: FastifyRequest<{ Querystring: CategoriesAnsweredQuery }>,
    reply: FastifyReply,
  ) => {
    const { id } = request.user;
    const { range } = request.query;
    return this.analyticsService.categoriesAnswered(id, range);
  };

  answersGroupByCategory = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    return this.analyticsService.answersGroupByCategory(request.user.id)
  }

}
