/**
 * Customer bookings API
 */

import type {
  CancelBookingInput,
  CreateBookingInput,
  CreateReviewInput,
  CustomerBooking,
} from '@drivetn/types';

import client from './client';

export const bookingsApi = {
  mine: async (): Promise<CustomerBooking[]> => {
    const { data } = await client.get<CustomerBooking[]>('/bookings/mine');
    return data;
  },

  create: async (input: CreateBookingInput): Promise<CustomerBooking> => {
    const { data } = await client.post<CustomerBooking>('/bookings', input);
    return data;
  },

  cancel: async (id: string, input: CancelBookingInput = {}): Promise<CustomerBooking> => {
    const { data } = await client.post<CustomerBooking>(`/bookings/${id}/cancel`, input);
    return data;
  },

  review: async (id: string, input: CreateReviewInput): Promise<CustomerBooking> => {
    const { data } = await client.post<CustomerBooking>(`/bookings/${id}/review`, input);
    return data;
  },
};
