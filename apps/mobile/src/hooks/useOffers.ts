/**
 * TanStack Query hook for vehicle offers search
 */

import type { OfferSearch } from '@drivetn/types';
import { useQuery } from '@tanstack/react-query';

import { offersApi } from '@/api/offers';

export function useOffers(filters: OfferSearch) {
  return useQuery({
    queryKey: ['offers', filters],
    queryFn: () => offersApi.search(filters),
  });
}
