/**
 * Application constants and configuration
 */

export const API_URL: string = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
export const MEDIA_URL: string =
  process.env.EXPO_PUBLIC_MEDIA_URL ?? 'http://localhost:9000/drivetn-public';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
} as const;

export const API_HEADERS = {
  PLATFORM: 'X-Platform',
  AUTHORIZATION: 'Authorization',
} as const;

export const PLATFORM_VALUE = 'mobile';
