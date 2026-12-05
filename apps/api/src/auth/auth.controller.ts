import {
  type AuthResult,
  type CurrentUser,
  forgotPasswordSchema,
  type ForgotPasswordRequest,
  handoffSchema,
  type HandoffRequest,
  loginSchema,
  type LoginRequest,
  emailOtpVerifySchema,
  type EmailOtpVerifyRequest,
  type OtpDispatch,
  type OtpRequest,
  otpRequestSchema,
  resetPasswordSchema,
  type ResetPasswordRequest,
  signupSchema,
  type SignupRequest,
} from '@drivetn/types';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';

import type { AuthenticatedUser } from '../common/auth/authenticated-user';
import { CurrentUser as CurrentUserParam, Public } from '../common/auth/decorators';
import { getRequestContext, type RequestContext } from '../common/http/request-context';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { APP_CONFIG } from '../config/config.constants';
import type { Env } from '../config/env';
import { RateLimit } from '../rate-limit/rate-limit.decorator';
import { clearSessionCookies, readRefreshToken, setSessionCookies } from './auth.cookies';
import {
  AuthResultDto,
  CurrentUserDto,
  ForgotPasswordDto,
  HandoffDto,
  LoginDto,
  OtpDispatchDto,
  OtpRequestDto,
  EmailOtpVerifyDto,
  ResetPasswordDto,
  SignupDto,
} from './auth.dto';
import { AuthService, type LoginOutcome } from './auth.service';

const OTP_ROUTE_LIMIT = { limit: 10, windowSeconds: 15 * 60 } as const;
const LOGIN_ROUTE_LIMIT = { limit: 30, windowSeconds: 15 * 60 } as const;

@ApiTags('auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(APP_CONFIG) private readonly config: Env,
  ) {}

  @Public()
  @Post('signup')
  @RateLimit({ name: 'signup', limit: 10, windowSeconds: 60 * 60 })
  @ApiOperation({
    summary: 'Inscription (client ou gérant d’agence selon le portail) et envoi du code email',
  })
  @ApiBody({ type: SignupDto })
  @ApiCreatedResponse({ type: OtpDispatchDto })
  signup(
    @Body(new ZodValidationPipe(signupSchema)) body: SignupRequest,
    @Req() request: Request,
  ): Promise<OtpDispatch> {
    return this.auth.signup(body, this.context(request));
  }

  @Public()
  @Post('otp/request')
  @HttpCode(HttpStatus.ACCEPTED)
  @RateLimit({ name: 'otp', ...OTP_ROUTE_LIMIT })
  @ApiOperation({
    summary: 'Renvoi du code de confirmation email, ou code de connexion sans mot de passe',
  })
  @ApiBody({ type: OtpRequestDto })
  @ApiAcceptedResponse({ type: OtpDispatchDto })
  requestOtp(
    @Body(new ZodValidationPipe(otpRequestSchema)) body: OtpRequest,
    @Req() request: Request,
  ): Promise<OtpDispatch> {
    return this.auth.requestOtp(body, this.context(request));
  }

  @Public()
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'otp-verify', limit: 30, windowSeconds: 15 * 60 })
  @ApiOperation({ summary: 'Confirme l’email après inscription et ouvre la session' })
  @ApiBody({ type: EmailOtpVerifyDto })
  @ApiOkResponse({ type: AuthResultDto })
  async verifySignup(
    @Body(new ZodValidationPipe(emailOtpVerifySchema)) body: EmailOtpVerifyRequest,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResult> {
    return this.respond(
      await this.auth.verifySignup(body, this.context(request)),
      response,
      request,
    );
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'login', ...LOGIN_ROUTE_LIMIT })
  @ApiOperation({ summary: 'Connexion par téléphone ou email et mot de passe' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ type: AuthResultDto })
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginRequest,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResult> {
    return this.respond(
      await this.auth.loginWithPassword(body, this.context(request)),
      response,
      request,
    );
  }

  @Public()
  @Post('login/otp')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'login', ...LOGIN_ROUTE_LIMIT })
  @ApiOperation({ summary: 'Connexion par code envoyé par email' })
  @ApiBody({ type: EmailOtpVerifyDto })
  @ApiOkResponse({ type: AuthResultDto })
  async loginWithOtp(
    @Body(new ZodValidationPipe(emailOtpVerifySchema)) body: EmailOtpVerifyRequest,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResult> {
    return this.respond(
      await this.auth.loginWithOtp(body, this.context(request)),
      response,
      request,
    );
  }

  @Public()
  @Post('password/forgot')
  @HttpCode(HttpStatus.ACCEPTED)
  @RateLimit({ name: 'otp', ...OTP_ROUTE_LIMIT })
  @ApiOperation({ summary: 'Envoie un code de réinitialisation du mot de passe' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiAcceptedResponse({ type: OtpDispatchDto })
  forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordRequest,
    @Req() request: Request,
  ): Promise<OtpDispatch> {
    return this.auth.forgotPassword(body, this.context(request));
  }

  @Public()
  @Post('password/reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RateLimit({ name: 'otp-verify', limit: 30, windowSeconds: 15 * 60 })
  @ApiOperation({ summary: 'Définit un nouveau mot de passe et ferme toutes les sessions' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiNoContentResponse()
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordRequest,
    @Req() request: Request,
  ): Promise<void> {
    await this.auth.resetPassword(body, this.context(request));
  }

  @Public()
  @Post('handoff')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'handoff', limit: 30, windowSeconds: 15 * 60 })
  @ApiOperation({ summary: 'Ouvre la session sur le portail du rôle (après connexion ailleurs)' })
  @ApiBody({ type: HandoffDto })
  @ApiOkResponse({ type: AuthResultDto })
  async handoff(
    @Body(new ZodValidationPipe(handoffSchema)) body: HandoffRequest,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResult> {
    return this.respond(
      await this.auth.handoff(body.code, this.context(request)),
      response,
      request,
    );
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renouvelle la session (rotation du refresh token)' })
  @ApiOkResponse({ type: CurrentUserDto })
  async refresh(
    @Body() body: { refreshToken?: string },
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CurrentUser | AuthResult> {
    const isMobile = this.isMobilePlatform(request);

    // Mobile : refreshToken dans le body
    // Web : refreshToken dans les cookies
    const refreshToken = isMobile ? body.refreshToken : readRefreshToken(request.cookies);

    try {
      if (refreshToken === undefined) {
        throw new UnauthorizedException('Session absente.');
      }

      const { user, tokens } = await this.auth.refresh(refreshToken, this.context(request));

      // Mobile : renvoyer les tokens dans le body
      if (isMobile) {
        return {
          status: 'authenticated',
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        };
      }

      // Web : cookies httpOnly (comportement actuel)
      setSessionCookies(response, tokens, this.config);
      return user;
    } catch (error) {
      if (!isMobile) {
        clearSessionCookies(response, this.config);
      }
      throw error;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Ferme la session courante' })
  @ApiNoContentResponse()
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(
      readRefreshToken(request.cookies),
      request.user?.id ?? null,
      this.context(request),
    );
    clearSessionCookies(response, this.config);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Utilisateur connecté' })
  @ApiOkResponse({ type: CurrentUserDto })
  me(@CurrentUserParam() user: AuthenticatedUser): Promise<CurrentUser> {
    return this.auth.me(user.id);
  }

  private context(request: Request): RequestContext {
    const ctx = getRequestContext(request, this.config.APP_DOMAIN);
    // Mobile app = portail client (évite le handoff web quand Host = IP LAN).
    if (this.isMobilePlatform(request)) {
      return { ...ctx, portal: 'client' };
    }
    return ctx;
  }

  private isMobilePlatform(request: Request): boolean {
    return request.headers['x-platform'] === 'mobile';
  }

  private respond(outcome: LoginOutcome, response: Response, request: Request): AuthResult {
    if (outcome.status === 'redirect') {
      return outcome;
    }

    // Mobile : renvoyer les tokens dans le body au lieu des cookies
    if (this.isMobilePlatform(request)) {
      return {
        status: 'authenticated',
        user: outcome.user,
        accessToken: outcome.tokens.accessToken,
        refreshToken: outcome.tokens.refreshToken,
      };
    }

    // Web : comportement actuel avec cookies httpOnly
    setSessionCookies(response, outcome.tokens, this.config);
    return { status: 'authenticated', user: outcome.user };
  }
}
