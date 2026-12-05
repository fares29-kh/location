/**
 * Public offers API endpoints
 */

import type { OfferSearch, OfferSearchResult, UnavailableRange } from '@drivetn/types';

import client from './client';

export interface VehicleAvailability {
  vehicleId: string;
  unavailable: UnavailableRange[];
}

export const offersApi = {
  search: async (params: OfferSearch = {}): Promise<OfferSearchResult> => {
    const { data } = await client.get<OfferSearchResult>('/offers', { params });
    return data;
  },

  availability: async (vehicleId: string): Promise<VehicleAvailability> => {
    const { data } = await client.get<VehicleAvailability>(`/offers/${vehicleId}/availability`);
    return data;
  },
};
