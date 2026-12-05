/**
 * Authenticated user profile API
 */

import type { ChangePasswordInput, CurrentUser, UpdateProfileInput } from '@drivetn/types';

import client from './client';

export const usersApi = {
  updateProfile: async (input: UpdateProfileInput): Promise<CurrentUser> => {
    const { data } = await client.patch<CurrentUser>('/users/me', input);
    return data;
  },

  changePassword: async (input: ChangePasswordInput): Promise<void> => {
    await client.post('/users/me/password', input);
  },
};
