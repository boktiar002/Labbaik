import { BookingApi } from '../API/BookingApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  BookingInput,
  BookingUpdate,
} from '@/lib/types';

export const BookingService = {
  list(params: QueryParams = {}) {
    return BookingApi.list(params);
  },

  get(id: number) {
    return BookingApi.get(id);
  },

  create(data: BookingInput) {
    return BookingApi.create(data);
  },

  update(id: number, data: BookingUpdate) {
    return BookingApi.update(id, data);
  },

  remove(id: number) {
    return BookingApi.remove(id);
  },
};