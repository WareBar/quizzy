import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { UnauthorizedError } from '../../errors.js';
import { AuthService } from './auth.service.js';
import { CSRF_COOKIE, REFRESH_COOKIE } from './auth.constants.js';
import {
  clearAuthCookies,
  createOpaqueToken,
  setAuthCookies,
  setCsrfCookie,
} from './auth.cookies.js';
import type { AuthLoginInput, CreateUserInput, UserResponse } from '@quizzy/shared';
import { OAuth2Client } from 'google-auth-library';


const googleClient = new OAuth2Client();

export class AuthController {
  constructor(private authService: AuthService, private fastify: FastifyInstance) {}

  register = async (
    request: FastifyRequest<{ Body: CreateUserInput }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.register(request.body);
    await this.issueSession(request, reply, user);
    return reply.code(201).send(user);
  };

  login = async (
    request: FastifyRequest<{ Body: AuthLoginInput }>,
    reply: FastifyReply
  ) => {
    const user = await this.authService.validateCredentials(request.body);
    await this.issueSession(request, reply, user);
    return reply.send(user);
  };

  googleLogin = async(
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    const {token} = request.body as {token:string};


    const ticket = await googleClient
      .verifyIdToken({ idToken: token, audience: this.fastify.config.GOOGLE_CLIENT_ID })
      .catch((error) => {
        request.log.warn(error);
        throw new UnauthorizedError('INVALID_GOOGLE_TOKEN', 'Google sign-in failed');
      });

    const user = await this.authService.googleLogin(ticket.getPayload())
    await this.issueSession(request, reply, user)
    return reply.send(user)
  }
  

  refresh = async (request: FastifyRequest, reply: FastifyReply) => {
    const refreshToken = request.cookies[REFRESH_COOKIE];
    if (!refreshToken) {
      throw new UnauthorizedError('INVALID_REFRESH_TOKEN', 'Refresh token is missing');
    }

    const { user, refreshToken: nextRefreshToken } =
      await this.authService.rotateRefreshSession(refreshToken);
    await this.issueSession(request, reply, user, nextRefreshToken);
    return reply.send(user);
  };

  logout = async (request: FastifyRequest, reply: FastifyReply) => {
    const refreshToken = request.cookies[REFRESH_COOKIE];
    if (refreshToken) await this.authService.revokeRefreshSession(refreshToken);
    clearAuthCookies(reply, this.fastify.config);
    return reply.code(204).send();
  };

  csrf = async (_request: FastifyRequest, reply: FastifyReply) => {
    const csrfToken = createOpaqueToken();
    setCsrfCookie(reply, this.fastify.config, csrfToken);
    return reply.send({ csrfToken });
  };

  private async issueSession(
    request: FastifyRequest,
    reply: FastifyReply,
    user: UserResponse,
    existingRefreshToken?: string
  ) {
    const refreshToken =
      existingRefreshToken ?? (await this.authService.createRefreshSession(user.id));

    setAuthCookies(reply, this.fastify.config, {
      accessToken: this.authService.signAccessToken(user),
      refreshToken,
      csrfToken: request.cookies[CSRF_COOKIE] ?? createOpaqueToken(),
    });
  }
}
