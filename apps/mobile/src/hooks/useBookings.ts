/**
 * TanStack Query hooks for customer bookings
 */

import type { CancelBookingInput, CreateBookingInput, CreateReviewInput } from '@drivetn/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { bookingsApi } from '@/api/bookings';

export function useMyBookings() {
  return useQuery({
    queryKey: ['bookings', 'mine'],
    queryFn: () => bookingsApi.mine(),
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookingInput) => bookingsApi.create(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bookings', 'mine'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input?: CancelBookingInput }) =>
      bookingsApi.cancel(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bookings', 'mine'] });
    },
  });
}

export function useReviewBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateReviewInput }) =>
      bookingsApi.review(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bookings', 'mine'] });
    },
  });
}
