import { PaymentApi } from '../API/PaymentApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type { PaymentInput } from '@/lib/types';

export const PaymentService = {
  list(params: QueryParams) {
    return PaymentApi.list(params);
  },

  get(id: number) {
    return PaymentApi.get(id);
  },

  create(data: PaymentInput) {
    return PaymentApi.create(data);
  },

  update(
    id: number,
    data: Partial<Omit<PaymentInput, 'bookingId'>>,
  ) {
    return PaymentApi.update(id, data);
  },

  remove(id: number) {
    return PaymentApi.remove(id);
  },
};