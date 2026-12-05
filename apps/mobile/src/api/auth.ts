/**
 * Authentication API endpoints
 */

import type {
  AuthResult,
  CurrentUser,
  SignupInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  EmailOtpVerifyInput,
  OtpRequestInput,
  OtpDispatch,
} from '@drivetn/types';

import client from './client';

export const authApi = {
  /**
   * Login with email/phone and password
   */
  login: async (identifier: string, password: string): Promise<AuthResult> => {
    const { data } = await client.post<AuthResult>('/auth/login', {
      identifier,
      password,
    });
    return data;
  },

  /**
   * Sign up as customer or agency owner
   */
  signup: async (input: SignupInput): Promise<OtpDispatch> => {
    const { data } = await client.post<OtpDispatch>('/auth/signup', input);
    return data;
  },

  /**
   * Verify email OTP after signup
   */
  verifySignup: async (input: EmailOtpVerifyInput): Promise<AuthResult> => {
    const { data } = await client.post<AuthResult>('/auth/otp/verify', input);
    return data;
  },

  /**
   * Login with email OTP (passwordless)
   */
  loginWithOtp: async (input: EmailOtpVerifyInput): Promise<AuthResult> => {
    const { data } = await client.post<AuthResult>('/auth/login/otp', input);
    return data;
  },

  /**
   * Request OTP code (resend or passwordless login)
   */
  requestOtp: async (input: OtpRequestInput): Promise<OtpDispatch> => {
    const { data } = await client.post<OtpDispatch>('/auth/otp/request', input);
    return data;
  },

  /**
   * Request password reset code
   */
  forgotPassword: async (input: ForgotPasswordInput): Promise<OtpDispatch> => {
    const { data } = await client.post<OtpDispatch>('/auth/password/forgot', input);
    return data;
  },

  /**
   * Reset password with OTP code
   */
  resetPassword: async (input: ResetPasswordInput): Promise<undefined> => {
    await client.post('/auth/password/reset', input);
  },

  /**
   * Refresh access token (automatic via interceptor)
   * Note: This is called automatically by the axios interceptor
   */
  refresh: async (refreshToken: string): Promise<AuthResult> => {
    const { data } = await client.post<AuthResult>('/auth/refresh', {
      refreshToken,
    });
    return data;
  },

  /**
   * Logout current session
   */
  logout: async (): Promise<void> => {
    await client.post('/auth/logout');
  },

  /**
   * Get current authenticated user
   */
  me: async (): Promise<CurrentUser> => {
    const { data } = await client.get<CurrentUser>('/auth/me');
    return data;
  },
};
