import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  Booking,
  BookingInput,
  BookingUpdate,
} from '@/lib/types';

export const BookingApi = {
  list(params: QueryParams = {}) {
    return getAxios<Paged<Booking>>({
      url: '/bookings',
      method: 'GET',
      params,
    });
  },

  get(id: number) {
    return getAxios<Booking>({
      url: `/bookings/${id}`,
      method: 'GET',
    });
  },

  create(data: BookingInput) {
    return getAxios<Booking>({
      url: '/bookings',
      method: 'POST',
      data,
    });
  },

  update(id: number, data: BookingUpdate) {
    return getAxios<Booking>({
      url: `/bookings/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/bookings/${id}`,
      method: 'DELETE',
    });
  },
};
