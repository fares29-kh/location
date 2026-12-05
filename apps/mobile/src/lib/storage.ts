/**
 * Secure storage helpers using Expo SecureStore
 * Uses platform native keychain (iOS) and keystore (Android)
 */

import * as SecureStore from 'expo-secure-store';

import { STORAGE_KEYS } from './constants';

export const storage = {
  /**
   * Save both access and refresh tokens
   */
  setTokens: async (accessToken: string, refreshToken: string): Promise<void> => {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
      SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  /**
   * Get access token
   */
  getAccessToken: (): Promise<string | null> => {
    return SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
  },

  /**
   * Get refresh token
   */
  getRefreshToken: (): Promise<string | null> => {
    return SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
  },

  /**
   * Clear all tokens (logout)
   */
  clearTokens: async (): Promise<void> => {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
    ]);
  },
};
