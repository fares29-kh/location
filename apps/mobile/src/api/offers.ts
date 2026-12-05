/**
 * Public offers API endpoints
 */

import type { OfferSearch, OfferSearchResult } from '@drivetn/types';

import client from './client';

export const offersApi = {
  /**
   * Search available vehicles
   */
  search: async (params: OfferSearch = {}): Promise<OfferSearchResult> => {
    const { data } = await client.get<OfferSearchResult>('/offers', { params });
    return data;
  },
};
