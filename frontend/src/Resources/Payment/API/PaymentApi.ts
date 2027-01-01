import { getAxios } from '@/config/axios-config';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  Paged,
  Payment,
  PaymentInput,
} from '@/lib/types';

export const PaymentApi = {
  list(params: QueryParams) {
    return getAxios<Paged<Payment>>({
      url: '/payments',
      method: 'GET',
      params,
    });
  },

  get(id: number) {
    return getAxios<Payment>({
      url: `/payments/${id}`,
      method: 'GET',
    });
  },

  create(data: PaymentInput) {
    return getAxios<Payment>({
      url: '/payments',
      method: 'POST',
      data,
    });
  },

  update(
    id: number,
    data: Partial<Omit<PaymentInput, 'bookingId'>>,
  ) {
    return getAxios<Payment>({
      url: `/payments/${id}`,
      method: 'PATCH',
      data,
    });
  },

  remove(id: number) {
    return getAxios<void>({
      url: `/payments/${id}`,
      method: 'DELETE',
    });
  },
};