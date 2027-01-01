import { ServiceApi } from '../API/ServiceApi';

import type { QueryParams } from '@/interfaces/IAxios';

import type {
  ServiceInput,
  ServiceUpdate,
} from '@/lib/types';

export const ServiceService = {
  list(params: QueryParams = {}) {
    return ServiceApi.list(params);
  },

  get(id: number) {
    return ServiceApi.get(id);
  },

  create(data: ServiceInput) {
    return ServiceApi.create(data);
  },

  update(id: number, data: ServiceUpdate) {
    return ServiceApi.update(id, data);
  },

  remove(id: number) {
    return ServiceApi.remove(id);
  },
};
